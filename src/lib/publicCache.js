import { apiFetch } from "../services/apiClient.js";
// Short-lived, tab-local public content cache. Never stores account responses.
const entries = new Map();
let generation = 0;
export function invalidatePublicCache() {
  entries.clear();
  generation++;
}
if (typeof window !== "undefined")
  window.addEventListener("cwh:content-changed", invalidatePublicCache);
const pending = new Map();
// Matches the blog API's 15s freshness window: a longer tab-local cache
// would keep showing the pre-edit version after publishing.
const TTL = 15_000;
const MAX_ENTRIES = 80;
let foreground = 0;

export const hasForegroundRequests = () => foreground > 0;

function withSignal(promise, signal) {
  if (!signal) return promise;
  if (signal.aborted)
    return Promise.reject(new DOMException("Aborted", "AbortError"));
  return new Promise((resolve, reject) => {
    const abort = () => reject(new DOMException("Aborted", "AbortError"));
    signal.addEventListener("abort", abort, { once: true });
    promise
      .then(resolve, reject)
      .finally(() => signal.removeEventListener("abort", abort));
  });
}

export async function publicFetch(url, { signal, background = false } = {}) {
  const requestGeneration = generation;
  const pendingKey = `${requestGeneration}:${url}`;
  if (signal?.aborted) throw new DOMException("Aborted", "AbortError");
  const cached = entries.get(url);
  if (cached && cached.expires > Date.now()) return cached.response.clone();
  entries.delete(url);
  if (!background) foreground++;
  try {
    if (!pending.has(pendingKey)) {
      // A consumer cancelling its view must not cancel other consumers.
      const request = apiFetch(url, {
        signal: AbortSignal.timeout(15_000),
        priority: background ? "low" : "auto",
      })
        .then(async (response) => {
          if (response.ok) {
            const data = await response
              .clone()
              .json()
              .catch(() => null);
            // Draft previews and personalized responses must never be cached.
            if (
              generation === requestGeneration &&
              (Array.isArray(data) || data?.isPublished === true)
            ) {
              if (entries.size >= MAX_ENTRIES)
                entries.delete(entries.keys().next().value);
              entries.set(url, {
                response: response.clone(),
                expires: Date.now() + TTL,
              });
            }
          }
          return response;
        })
        .finally(() => pending.delete(pendingKey));
      pending.set(pendingKey, request);
    }
    const response = await withSignal(pending.get(pendingKey), signal);
    return response.clone();
  } finally {
    if (!background) foreground--;
  }
}
