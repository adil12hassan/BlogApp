import { test, expect } from "@playwright/test";
import { mockApi, blog } from "./fixtures";

test("midnight theme covers authentication and workspaces on desktop and mobile", async ({
  page,
}) => {
  test.setTimeout(120000);
  await mockApi(page, { reader: true, admin: true });
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const width of [1440, 390, 320]) {
    await page.setViewportSize({ width, height: 1000 });
    for (const [path, name] of [
      ["/login", "login"],
      ["/signup", "signup"],
      ["/admin", "admin-login"],
      ["/dashboard", "reader-dashboard"],
      ["/admin/dashboard", "admin-dashboard"],
    ]) {
      await page.goto(path);
      await expect(page.locator("h1").first()).toBeVisible();
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        `${path} at ${width}`,
      ).toBe(true);
      expect(
        await page.evaluate(() =>
          getComputedStyle(document.documentElement)
            .getPropertyValue("--page")
            .trim(),
        ),
      ).toBe("#07182d");
      if (width !== 320)
        await page.screenshot({
          path: `test-results/${name}-${width}.png`,
          fullPage: true,
        });
    }
  }
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/login");
  await page.getByRole("button", { name: /switch to light/i }).click();
  await expect(page.locator("html")).not.toHaveClass(/dark/);
  await page.screenshot({
    path: "test-results/login-light.png",
    fullPage: true,
  });
  await page.goto("/dashboard");
  await expect(page.locator("html")).not.toHaveClass(/dark/);
  await expect(
    page.getByRole("heading", { name: "Your dashboard", exact: true }),
  ).toBeVisible();
  await expect(page.locator(".activity-card").first()).toContainText("0");
  await page.screenshot({
    path: "test-results/dashboard-light.png",
    fullPage: true,
  });
});

test("failed dashboard data is not presented as zero activity", async ({
  page,
}) => {
  await mockApi(page, { reader: true, admin: true });
  await page.route("**/api/users/me/history", (route) =>
    route.fulfill({ status: 503, contentType: "application/json", body: "{}" }),
  );
  await page.goto("/dashboard");
  await expect(
    page.getByText(
      "Reading history is unavailable. Please refresh to try again.",
    ),
  ).toBeVisible();
  await expect(page.locator(".activity-card").last()).toContainText("—");
  await page.route("**/api/books/admin/all", (route) =>
    route.fulfill({ status: 503, contentType: "application/json", body: "{}" }),
  );
  await page.goto("/admin/dashboard");
  await expect(page.getByRole("alert")).toBeVisible();
  await expect(page.locator(".activity-card").first()).toContainText("—");
  await expect(
    page.getByText(
      "Recent content is unavailable. Please refresh to try again.",
    ),
  ).toBeVisible();
});

test("homepage, actual WebGL, themes and local screenshots", async ({
  page,
}) => {
  test.setTimeout(90000);
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await mockApi(page);
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "I engineer",
  );
  await expect(page.locator(".scene-canvas canvas")).toBeVisible({
    timeout: 20000,
  });
  await expect(page.getByText("Interface study")).toBeVisible();
  await page.screenshot({ path: "test-results/home-desktop.png" });
  await page.getByRole("button", { name: /switch to light/i }).click();
  await expect(page.locator("html")).not.toHaveClass(/dark/);
  await page.reload();
  await expect(page.locator("html")).not.toHaveClass(/dark/);
  await expect(page.locator(".hero-copy h1")).toBeVisible();
  await expect(page.locator(".scene-canvas canvas")).toBeVisible({
    timeout: 30000,
  });
  await page.screenshot({ path: "test-results/home-light.png" });
  expect(errors).toEqual([]);
});

for (const width of [320, 375, 390, 480, 768, 1024, 1280, 1440, 1920, 2560]) {
  test("responsive homepage at " + width, async ({ page }) => {
    await mockApi(page, { empty: true });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await expect(page.locator("h1")).toBeVisible();
    await expect(page.locator(".scene-fallback")).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    if (width === 390)
      await page.screenshot({
        path: "test-results/home-mobile.png",
        fullPage: true,
      });
  });
}

test("mobile drawer keyboard, close and service contact prefill", async ({
  page,
}) => {
  await mockApi(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const toggle = page.getByRole("button", { name: "Open navigation" });
  await toggle.click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(toggle).toBeFocused();
  await page.goto("/services");
  await page.getByRole("link", { name: "Request quote" }).first().click();
  await expect(page.getByLabel("Subject", { exact: true })).toHaveValue(
    "Project inquiry: Frontend Development",
  );
  await expect(page.getByLabel("Subject", { exact: true })).toBeInViewport();
});

test("blog filtering, catalog search, sanitized article and reader interactions", async ({
  page,
}) => {
  const calls = await mockApi(page, { reader: true });
  await page.goto("/blogs");
  await page.getByLabel("Topic", { exact: true }).selectOption("React");
  await expect(
    page.locator("main").getByRole("heading", { name: "Node systems" }),
  ).toHaveCount(0);
  await page
    .getByRole("link", { name: /Testing thoughtful interfaces/ })
    .click();
  await expect(
    page.getByRole("navigation", { name: "Table of contents" }),
  ).toBeVisible();
  expect(await page.evaluate(() => window.xss)).toBeUndefined();
  await page.getByRole("button", { name: "Save for later" }).click();
  await expect(
    page.getByRole("button", { name: "Saved", exact: true }),
  ).toBeVisible();
  await page.getByLabel("Write a comment").fill("A useful test comment.");
  await page.getByRole("button", { name: "Post comment" }).click();
  await expect(
    page.getByText("A useful test comment.", { exact: true }),
  ).toBeVisible();
  expect(
    calls.filter(
      (c) => c.path === "/users/me/history/" + blog._id && c.method === "POST",
    ),
  ).toHaveLength(1);
  expect(
    calls.some(
      (c) =>
        c.path === "/users/me/bookmarks/" + blog._id && c.method === "POST",
    ),
  ).toBe(true);
  await page.goto("/books");
  await page.getByLabel("Search books").fill("no-match");
  await expect(
    page.getByText("No matches. Try a different search or category."),
  ).toBeVisible();
});

test("contact failure preserves input and never reports success", async ({
  page,
}) => {
  await mockApi(page);
  await page.route("**/api/send-email", (route) =>
    route.fulfill({
      status: 503,
      contentType: "application/json",
      body: JSON.stringify({ error: "Unavailable" }),
    }),
  );
  await page.goto("/#contact");
  await page.getByLabel("Full Name", { exact: true }).fill("Test Reader");
  await page
    .getByLabel("Email Address", { exact: true })
    .fill("reader@example.test");
  await page.getByLabel("Subject", { exact: true }).fill("Test inquiry");
  await page
    .getByLabel("Message", { exact: true })
    .fill("A message for a local test only.");
  await page.getByRole("button", { name: "Send Message" }).click();
  await expect(
    page.getByRole("status").filter({ hasText: "temporarily unavailable" }),
  ).toBeVisible();
  await expect(page.getByLabel("Message", { exact: true })).toHaveValue(
    "A message for a local test only.",
  );
});

test("public, reader and admin routes render with test sessions", async ({
  page,
}) => {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await mockApi(page, { reader: true, admin: true });
  test.setTimeout(120000);
  const paths = [
    "/about",
    "/projects",
    "/profiles",
    "/services",
    "/blogs",
    "/blog/test-article",
    "/publications",
    "/courses",
    "/courses/test-article",
    "/books",
    "/books/test-article",
    "/privacy",
    "/terms",
    "/cookies",
    "/login",
    "/signup",
    "/dashboard",
    "/dashboard/saved",
    "/dashboard/reactions",
    "/dashboard/history",
    "/dashboard/comments",
    "/dashboard/profile",
    "/dashboard/settings",
    "/admin",
    "/admin/dashboard",
    "/admin/blogs",
    "/admin/blog/new",
    "/admin/blog/edit/" + blog._id,
  ];
  for (const resource of ["courses", "books", "projects", "profiles"])
    paths.push(
      "/admin/" + resource,
      "/admin/" + resource + "/new",
      "/admin/" + resource + "/" + blog._id + "/edit",
    );
  for (const path of paths) {
    await page.goto(path);
    await expect(page.locator("h1").first(), path).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      path,
    ).toBe(true);
  }
  expect(errors).toEqual([]);
});

test("protected pages redirect and login restores destination", async ({
  page,
}) => {
  await mockApi(page);
  await page.goto("/dashboard/saved");
  await expect(page).toHaveURL(/\/login$/);
  await page
    .getByLabel("Email address", { exact: true })
    .fill("reader@example.test");
  await page.getByLabel("Password", { exact: true }).fill("test-password");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page).toHaveURL(/\/dashboard\/saved$/);
  await page.goto("/admin/projects");
  await expect(page).toHaveURL(/\/admin$/);
});

test("reader profile updates and reacts using article IDs", async ({
  page,
}) => {
  const calls = await mockApi(page, { reader: true });
  await page.goto("/dashboard/profile");
  await page.getByLabel("Display name").fill("Updated Reader");
  await page.getByRole("button", { name: "Save profile" }).click();
  await expect(page.getByRole("status")).toContainText(
    "Your profile was updated.",
  );
  expect(
    calls.some(
      (c) =>
        c.path === "/users/me" &&
        c.method === "PUT" &&
        c.body.name === "Updated Reader",
    ),
  ).toBe(true);
  await page.goto("/blog/test-article");
  await page
    .getByRole("button", { name: /Like$/, exact: false })
    .first()
    .click();
  await expect
    .poll(
      () =>
        calls.filter(
          (c) =>
            c.path === "/users/me/reactions/" + blog._id && c.method === "POST",
        ).length,
    )
    .toBe(1);
});

test("admin book creation and confirmed deletion call actual contracts", async ({
  page,
}) => {
  const calls = await mockApi(page, { admin: true });
  await page.goto("/admin/books/new");
  await page.getByLabel("Title", { exact: false }).fill("Local test book");
  await page
    .getByLabel("Short description")
    .fill("Created only inside the automated test.");
  await page.getByRole("button", { name: "Create book" }).click();
  await expect(page).toHaveURL(/\/admin\/books$/);
  expect(
    calls.some(
      (c) =>
        c.path === "/books" &&
        c.method === "POST" &&
        c.body.title === "Local test book" &&
        c.body.isPublished === false,
    ),
  ).toBe(true);
  page.once("dialog", (dialog) => dialog.dismiss());
  await page.getByRole("button", { name: "Delete", exact: true }).click();
  expect(calls.some((c) => c.method === "DELETE")).toBe(false);
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Delete", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "No books yet" }),
  ).toBeVisible();
  expect(
    calls.some((c) => c.path === "/books/" + blog._id && c.method === "DELETE"),
  ).toBe(true);
});

test("WebGL unavailable, retry, direct refresh and history navigation", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      return type.startsWith("webgl")
        ? null
        : original.call(this, type, ...args);
    };
  });
  await mockApi(page);
  await page.goto("/");
  await expect(page.locator(".scene-fallback")).toBeVisible();
  await page
    .locator(".hero-actions")
    .getByRole("link", { name: "Explore my work" })
    .click();
  await expect(page).toHaveURL(/\/projects$/);
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Built with purpose." }),
  ).toBeVisible();
  await page.goBack();
  await expect(page.locator(".hero-copy h1")).toBeVisible();
  await page.goForward();
  await expect(page).toHaveURL(/\/projects$/);
});

test("failed collection can retry and browser back restores scroll position", async ({
  page,
}) => {
  await mockApi(page);
  let fail = true;
  await page.route("**/api/projects", (route) =>
    route.fulfill({
      status: fail ? 503 : 200,
      contentType: "application/json",
      body: fail ? "{}" : "[]",
    }),
  );
  await page.goto("/projects");
  await expect(page.getByText("A brief interruption.")).toBeVisible();
  fail = false;
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(page.getByText("A new chapter is on its way.")).toBeVisible();
  await page.goto("/");
  await page.locator("#about").scrollIntoViewIfNeeded();
  const before = await page.evaluate(() => window.scrollY);
  // Click the visible sticky navigation without Playwright's automatic
  // scroll-into-view changing the position we are testing.
  const aboutLink = await page
    .locator(".desktop-nav")
    .getByRole("link", { name: "About", exact: true })
    .boundingBox();
  await page.mouse.click(
    aboutLink.x + aboutLink.width / 2,
    aboutLink.y + aboutLink.height / 2,
  );
  await expect(page).toHaveURL(/\/about$/);
  await expect(page.locator(".about-page, main").first()).toBeVisible();
  await page.goBack();
  await expect
    .poll(async () =>
      Math.abs((await page.evaluate(() => window.scrollY)) - before),
    )
    .toBeLessThan(100);
});
