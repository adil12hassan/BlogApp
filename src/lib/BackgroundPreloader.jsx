import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import API_BASE_URL from './api';
import { publicFetch, hasForegroundRequests } from './publicCache';
import { publicPageLoaders } from './pageLoaders';

export default function BackgroundPreloader() {
    const { pathname } = useLocation();
    useEffect(() => {
        if (/^\/(admin|dashboard|login|signup)(\/|$)/.test(pathname)) return;
        const connection = navigator.connection;
        if (connection?.saveData || /(^|-)2g$/.test(connection?.effectiveType || '')) return;
        let stopped = false;
        let timer;
        const tasks = [
            ...Object.values(publicPageLoaders),
            ...['blogs', 'projects', 'profiles', 'books', 'courses'].map((type) => async () => {
                const response = await publicFetch(`${API_BASE_URL}/${type}`, { background: true });
                if (!response.ok || !['blogs', 'books', 'courses'].includes(type)) return;
                const items = await response.json();
                // Bound speculative work; remaining links warm on hover/focus.
                if (Array.isArray(items)) for (const item of items.slice(0, 12)) {
                    if (item.slug) tasks.push(() => publicFetch(`${API_BASE_URL}/${type}/${encodeURIComponent(item.slug)}`, { background: true }));
                }
            }),
        ];
        async function next() {
            if (stopped) return;
            if (document.readyState !== 'complete' || document.hidden || hasForegroundRequests()) {
                timer = setTimeout(next, 1000);
                return;
            }
            const task = tasks.shift();
            if (!task) return;
            try { await task(); } catch { /* Navigation retries failed preloads normally. */ }
            if (!stopped) timer = setTimeout(next, 400);
        }
        timer = setTimeout(next, 2000);
        function warmLink(event) {
            const anchor = event.target.closest?.('a[href]');
            if (!anchor) return;
            const url = new URL(anchor.href, window.location.href);
            if (url.origin !== window.location.origin) return;
            const match = url.pathname.match(/^\/(blog|books|courses)\/([^/]+)$/);
            if (match) void publicFetch(`${API_BASE_URL}/${match[1] === 'blog' ? 'blogs' : match[1]}/${match[2]}`, { background: true }).catch(() => {});
        }
        document.addEventListener('pointerover', warmLink);
        document.addEventListener('focusin', warmLink);
        return () => {
            stopped = true;
            clearTimeout(timer);
            document.removeEventListener('pointerover', warmLink);
            document.removeEventListener('focusin', warmLink);
        };
    }, [pathname]);
    return null;
}
