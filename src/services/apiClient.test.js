import { test } from "node:test";
import assert from "node:assert/strict";
import { apiRequest, apiFetch } from "./apiClient.js";

test("API serializes JSON, includes cookies, and accepts empty responses", async () => {
  const original = globalThis.fetch;
  const requests = [];
  globalThis.fetch = async (url, options) => {
    requests.push({ url, options });
    return new Response(null, { status: 204 });
  };
  try {
    assert.equal(
      await apiRequest("/users/me", {
        method: "PUT",
        body: { name: "Reader" },
      }),
      null,
    );
    assert.equal(requests[0].url, "/api/users/me");
    assert.equal(requests[0].options.credentials, "include");
    assert.equal(requests[0].options.redirect, "error");
    assert.equal(requests[0].options.body, '{"name":"Reader"}');
  } finally {
    globalThis.fetch = original;
  }
});

test("API handles server errors, HTML proxy failures and unsafe origins", async () => {
  const original = globalThis.fetch;
  try {
    globalThis.fetch = async () =>
      Response.json({ error: "A field is required" }, { status: 400 });
    await assert.rejects(apiRequest("/send-email"), /A field is required/);
    globalThis.fetch = async () =>
      new Response("<html>Internal information</html>", { status: 500 });
    await assert.rejects(apiRequest("/blogs"), /server could not complete/);
    globalThis.fetch = async () => new Response("<html>Unexpected</html>");
    await assert.rejects(apiRequest("/blogs"), /unexpected response/);
    await assert.rejects(apiFetch("https://example.test/api"), /same-origin/);
    await assert.rejects(apiFetch("/api/../outside"), /same-origin/);
    await assert.rejects(apiFetch("/api/%2e%2e/outside"), /same-origin/);
    await assert.rejects(apiFetch("/api/\\outside"), /same-origin/);
  } finally {
    globalThis.fetch = original;
  }
});

test("API cancels requests and does not retry mutations", async () => {
  const original = globalThis.fetch;
  let count = 0;
  try {
    globalThis.fetch = async () => {
      count++;
      throw new Error("Offline");
    };
    await assert.rejects(
      apiRequest("/send-email", { method: "POST", body: {} }),
      /Could not connect/,
    );
    assert.equal(count, 1);
    globalThis.fetch = (url, { signal }) =>
      new Promise((resolve, reject) => {
        signal.addEventListener("abort", () => reject(signal.reason), {
          once: true,
        });
      });
    const controller = new AbortController();
    const pending = apiRequest("/blogs", { signal: controller.signal });
    controller.abort();
    await assert.rejects(pending, { name: "AbortError" });
  } finally {
    globalThis.fetch = original;
  }
});
