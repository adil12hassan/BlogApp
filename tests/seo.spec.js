import { test, expect } from "@playwright/test";
import { mockApi } from "./fixtures";

test("Hassan branding, social image and favicon are served with unique metadata", async ({
  page,
  request,
}) => {
  await mockApi(page);
  await page.goto("/");
  await expect(
    page.getByRole("link", { name: "Hassan home", exact: true }),
  ).toBeVisible();
  await expect(page.locator(".wordmark").first()).toHaveText("Hassan.");
  await expect(page.locator('meta[property="og:site_name"]')).toHaveCount(1);
  await expect(page.locator('meta[property="og:site_name"]')).toHaveAttribute(
    "content",
    "Hassan",
  );
  await expect(page.locator('meta[property="og:image"]')).toHaveCount(1);
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
    "content",
    "https://code-with-hassan-phi.vercel.app/adil.jpg",
  );
  await expect(page.locator('meta[name="twitter:image:alt"]')).toHaveAttribute(
    "content",
    /Adil Hassan/,
  );
  const picture = await request.get("/adil.jpg");
  expect(picture.ok()).toBe(true);
  expect(picture.headers()["content-type"]).toContain("image/jpeg");
  const favicon = await request.get("/favicon.svg");
  expect(favicon.headers()["content-type"]).toContain("image/svg+xml");
  expect(await favicon.text()).toContain("Hassan — H monogram");
  const touchIcon = await request.get("/apple-touch-icon.png");
  expect(touchIcon.headers()["content-type"]).toContain("image/png");
});

test("route metadata updates without stale canonical or social tags", async ({
  page,
}) => {
  await mockApi(page, { reader: true });
  await page.goto("/blog/test-article");
  await expect(page.locator('meta[property="og:type"]')).toHaveAttribute(
    "content",
    "article",
  );
  await expect(page.locator('meta[property="article:tag"]')).toHaveAttribute(
    "content",
    "React",
  );
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    /\/blog\/test-article$/,
  );
  await page.getByRole("link", { name: "Hassan home", exact: true }).click();
  await expect(page.locator('meta[property="og:type"]')).toHaveAttribute(
    "content",
    "website",
  );
  await expect(page.locator('meta[property="article:tag"]')).toHaveCount(0);
  await page.goto("/dashboard/profile");
  await expect(page.locator('meta[name="robots"]')).toHaveCount(1);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    "noindex, nofollow",
  );
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    /\/dashboard\/profile$/,
  );
  await page.goto("/login");
  await expect(page.locator(".auth-brand")).toHaveText("Hassan.");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    /\/login$/,
  );
});

test("sitemap index preserves dynamic content and lists every non-admin static route", async ({
  page,
  request,
}) => {
  const index = await request.get("/sitemap.xml");
  const pages = await request.get("/sitemap-pages.xml");
  expect(index.headers()["content-type"]).toMatch(/xml/);
  expect(pages.headers()["content-type"]).toMatch(/xml/);
  const result = await page.evaluate(
    ({ indexXml, pagesXml }) => {
      const parser = new DOMParser();
      const indexDoc = parser.parseFromString(indexXml, "application/xml");
      const pagesDoc = parser.parseFromString(pagesXml, "application/xml");
      return {
        errors:
          indexDoc.querySelectorAll("parsererror").length +
          pagesDoc.querySelectorAll("parsererror").length,
        children: [...indexDoc.querySelectorAll("loc")].map(
          (node) => node.textContent,
        ),
        paths: [...pagesDoc.querySelectorAll("loc")].map(
          (node) => new URL(node.textContent).pathname,
        ),
      };
    },
    { indexXml: await index.text(), pagesXml: await pages.text() },
  );
  expect(result.errors).toBe(0);
  expect(result.children).toEqual([
    "https://code-with-hassan-phi.vercel.app/sitemap-pages.xml",
    "https://code-with-hassan-phi.vercel.app/api/sitemap.xml",
  ]);
  expect(result.paths).toEqual(
    expect.arrayContaining([
      "/",
      "/about",
      "/projects",
      "/profiles",
      "/services",
      "/blogs",
      "/publications",
      "/courses",
      "/books",
      "/login",
      "/signup",
      "/dashboard",
      "/dashboard/saved",
      "/dashboard/reactions",
      "/dashboard/history",
      "/dashboard/comments",
      "/dashboard/profile",
      "/dashboard/settings",
      "/privacy",
      "/terms",
      "/cookies",
    ]),
  );
  expect(new Set(result.paths).size).toBe(21);
  expect(result.paths.some((path) => path.startsWith("/admin"))).toBe(false);
});
