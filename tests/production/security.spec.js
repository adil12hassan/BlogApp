import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
import { Buffer } from "node:buffer";
import { mockApi, blog } from "../fixtures.js";

const deployment = JSON.parse(
  readFileSync(new URL("../../vercel.json", import.meta.url), "utf8"),
);
const securityHeaders = Object.fromEntries(
  deployment.headers[0].headers.map(({ key, value }) => [key, value]),
);

test.beforeEach(async ({ page }) => {
  await mockApi(page, { reader: true, admin: true });
  // Vite preview does not apply Vercel configuration. Exercise its exact headers
  // against the real compiled app, with isolated API fixtures.
  await page.route("**/*", async (route) => {
    if (route.request().resourceType() !== "document") return route.fallback();
    const response = await route.fetch();
    await route.fulfill({
      response,
      headers: { ...response.headers(), ...securityHeaders },
    });
  });
  await page.addInitScript(() => {
    window.policyViolations = [];
    document.addEventListener("securitypolicyviolation", (event) =>
      window.policyViolations.push(event.effectiveDirective),
    );
  });
});

test("production security policy permits the hero, login and editor", async ({
  page,
}) => {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  await page.goto("/");
  await expect(page.locator(".scene-canvas canvas")).toBeVisible({
    timeout: 30000,
  });
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  expect(await page.evaluate(() => window.policyViolations)).toEqual([]);
  await page.goto("/login");
  await expect(
    page.getByRole("button", { name: "Sign in", exact: true }),
  ).toBeVisible();
  expect(await page.evaluate(() => window.policyViolations)).toEqual([]);
  await page.goto("/admin/blog/new");
  await expect(page.locator(".tiptap"), JSON.stringify(errors)).toBeVisible();
  await page.locator(".tiptap").fill("A local editor security check.");
  expect(await page.evaluate(() => window.policyViolations)).toEqual([]);
});

test("stored markup and unsafe admin URLs cannot execute scripts", async ({
  page,
}) => {
  await page.route("**/api/blogs/test-article", (route) =>
    route.fulfill({
      json: {
        ...blog,
        content:
          '<h2>Safe heading</h2><script>window.injected=true</script><img src="/missing-image" onerror="window.injected=true"><a href="javascript:window.injected=true">Unsafe link</a><iframe srcdoc="<script>window.injected=true</script>"></iframe><form action="https://example.test"><input name="password"></form>',
      },
    }),
  );
  await page.goto("/blog/test-article");
  await expect(
    page.getByRole("heading", { name: "Safe heading" }),
  ).toBeVisible();
  await expect(
    page.locator(
      "article script, article iframe, article form, article [onerror]",
    ),
  ).toHaveCount(0);
  await expect(page.locator('article a[href^="javascript:"]')).toHaveCount(0);
  expect(await page.evaluate(() => window.injected)).toBeUndefined();
  await page.route("**/api/projects/admin/all", (route) =>
    route.fulfill({
      json: [
        {
          ...blog,
          demoUrl: "javascript:window.injected=true",
          technologies: [],
        },
      ],
    }),
  );
  await page.goto("/admin/projects");
  await expect(page.getByText(blog.title)).toBeVisible();
  await expect(
    page.getByRole("link", { name: "View", exact: true }),
  ).toHaveCount(0);
  expect(await page.evaluate(() => window.injected)).toBeUndefined();
});

test("profile upload rejects unsupported files before reading them", async ({
  page,
}) => {
  await page.goto("/dashboard/profile");
  await page.getByLabel(/Profile image/).setInputFiles({
    name: "payload.svg",
    mimeType: "image/svg+xml",
    buffer: Buffer.from(
      '<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)"/>',
    ),
  });
  await expect(page.getByRole("alert")).toContainText(
    "Choose a PNG, JPEG, or WebP image.",
  );
  await expect(page.locator('input[type="file"]')).toHaveValue("");
});
