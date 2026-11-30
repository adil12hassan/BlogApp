// Short-lived, tab-local public content cache. Never stores account responses.
const entries = new Map();
const pending = new Map();
const TTL = 60_000;
const MAX_ENTRIES = 80;
let foreground = 0;

export const hasForegroundRequests = () => foreground > 0;

function withSignal(promise, signal) {
    if (!signal) return promise;
    if (signal.aborted) return Promise.reject(new DOMException('Aborted', 'AbortError'));
    return new Promise((resolve, reject) => {
        const abort = () => reject(new DOMException('Aborted', 'AbortError'));
        signal.addEventListener('abort', abort, { once: true });
        promise.then(resolve, reject).finally(() => signal.removeEventListener('abort', abort));
    });
}

export async function publicFetch(url, { signal, background = false } = {}) {
    if (signal?.aborted) throw new DOMException('Aborted', 'AbortError');
    const cached = entries.get(url);
    if (cached && cached.expires > Date.now()) return cached.response.clone();
    entries.delete(url);
    if (!background) foreground++;
    try {
        if (!pending.has(url)) {
            // A consumer cancelling its view must not cancel other consumers.
            const request = fetch(url, { signal: AbortSignal.timeout(15_000), priority: background ? 'low' : 'auto' })
                .then(async (response) => {
                    if (response.ok) {
                        const data = await response.clone().json();
                        // Draft previews and personalized responses must never be cached.
                        if (Array.isArray(data) || data.isPublished === true) {
                            if (entries.size >= MAX_ENTRIES) entries.delete(entries.keys().next().value);
                            entries.set(url, { response: response.clone(), expires: Date.now() + TTL });
                        }
                    }
                    return response;
                }).finally(() => pending.delete(url));
            pending.set(url, request);
        }
        const response = await withSignal(pending.get(url), signal);
        return response.clone();
    } finally {
        if (!background) foreground--;
    }
}
