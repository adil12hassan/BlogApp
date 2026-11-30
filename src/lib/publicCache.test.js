/* global global, setImmediate */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { publicFetch, hasForegroundRequests } from './publicCache.js';

test('public cache deduplicates, isolates cancellation, retries failures, and excludes drafts', async () => {
    const originalFetch = global.fetch;
    let requests = 0;
    let release;
    global.fetch = async () => {
        requests++;
        await new Promise((resolve) => { release = resolve; });
        return Response.json([{ title: 'Published' }]);
    };
    try {
        const controller = new AbortController();
        const first = publicFetch('/test/list', { signal: controller.signal });
        const second = publicFetch('/test/list');
        assert.equal(requests, 1);
        assert.equal(hasForegroundRequests(), true);
        controller.abort();
        await assert.rejects(first, { name: 'AbortError' });
        release();
        assert.deepEqual(await (await second).json(), [{ title: 'Published' }]);
        assert.equal(hasForegroundRequests(), false);
        const cached = await publicFetch('/test/list');
        assert.deepEqual(await cached.json(), [{ title: 'Published' }]);
        assert.equal(requests, 1);

        global.fetch = async () => { requests++; return Response.json({ isPublished: false }); };
        await publicFetch('/test/draft');
        await publicFetch('/test/draft');
        assert.equal(requests, 3);

        global.fetch = async () => { requests++; throw new Error('Offline'); };
        await assert.rejects(publicFetch('/test/retry'), /Offline/);
        global.fetch = async () => { requests++; return Response.json({ isPublished: true }); };
        await publicFetch('/test/retry');
        assert.equal(requests, 5);
        assert.equal(hasForegroundRequests(), false);

        const originalNow = Date.now;
        try {
            Date.now = () => originalNow() + 61_000;
            await publicFetch('/test/list');
            assert.equal(requests, 6);
        } finally { Date.now = originalNow; }
        await new Promise(setImmediate);
    } finally { global.fetch = originalFetch; }
});
