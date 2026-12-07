const messages = {
  401: "Your session has expired. Please sign in again.",
  403: "You do not have permission to do that.",
  404: "This content could not be found.",
  409: "This change conflicts with existing content.",
  429: "Too many requests. Please wait a few minutes and try again.",
  500: "The server could not complete this request.",
  503: "The service is temporarily unavailable.",
};

export async function apiFetch(url, options = {}) {
  const base = "https://api.invalid";
  const resolved = typeof url === "string" ? new URL(url, base) : null;
  if (
    !resolved ||
    !/^\/api(?:\/|$)/.test(url) ||
    url.includes("\\") ||
    resolved.origin !== base ||
    !/^\/api(?:\/|$)/.test(resolved.pathname)
  )
    throw new Error("API requests must use the same-origin /api path.");
  const controller = new AbortController();
  const abort = () => controller.abort(options.signal?.reason);
  options.signal?.addEventListener("abort", abort, { once: true });
  if (options.signal?.aborted) abort();
  const timer = setTimeout(
    () =>
      controller.abort(new DOMException("Request timed out", "TimeoutError")),
    15000,
  );
  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
      credentials: "include",
      redirect: "error",
      headers: { Accept: "application/json", ...options.headers },
    });
    if (response.status === 401)
      globalThis.window?.dispatchEvent(
        new CustomEvent("cwh:unauthorized", { detail: { url } }),
      );
    if (response.ok && options.method && options.method !== "GET")
      globalThis.window?.dispatchEvent(new Event("cwh:content-changed"));
    return response;
  } catch (error) {
    if (options.signal?.aborted) throw error;
    throw new Error(
      controller.signal.aborted
        ? "The request timed out. Please try again."
        : "Could not connect. Check your connection and try again.",
      { cause: error },
    );
  } finally {
    clearTimeout(timer);
    options.signal?.removeEventListener("abort", abort);
  }
}

export async function apiRequest(path, options = {}) {
  const body =
    options.body && typeof options.body !== "string"
      ? JSON.stringify(options.body)
      : options.body;
  const response = await apiFetch(`/api${path}`, {
    ...options,
    body,
    headers: {
      ...(body ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
    },
  });
  const text = await response.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    /* Proxy failures may return HTML. */
  }
  if (!response.ok) {
    const error = new Error(
      messages[response.status] ||
        data?.message ||
        data?.error ||
        "The request could not be completed.",
    );
    error.status = response.status;
    throw error;
  }
  if (text && data === null)
    throw new Error("The server returned an unexpected response.");
  return data;
}
