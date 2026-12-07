// Test-only data. Requests are intercepted locally; no production mutations.
export const blog = {
  _id: "507f1f77bcf86cd799439011",
  slug: "test-article",
  title: "Testing thoughtful interfaces",
  description: "A test fixture for the editorial reading experience.",
  content:
    '<h2>Start with people</h2><p>Reliable interfaces help people get things done.</p><h2>Refine the details</h2><p>Test the whole experience.</p><img src=x onerror="window.xss=true"><script>window.xss=true</script>',
  tags: ["React"],
  isPublished: true,
  createdAt: "2026-01-01",
  updatedAt: "2026-01-02",
};
export const user = {
  id: "reader-test",
  name: "Test Reader",
  email: "reader@example.test",
};
export async function mockApi(
  page,
  { reader = false, admin = false, empty = false } = {},
) {
  const calls = [];
  let loggedIn = reader;
  await page.route("**/api/**", async (route) => {
    const request = route.request();
    const path = new URL(request.url()).pathname.replace("/api", "");
    const method = request.method();
    calls.push({ path, method, body: request.postDataJSON() });
    let body = {},
      status = 200;
    if (path === "/users/login" || path === "/users/register") {
      loggedIn = true;
      body = { user };
    } else if (path === "/users/logout") {
      loggedIn = false;
      body = { message: "Signed out" };
    } else if (path === "/users/me") {
      status = loggedIn ? 200 : 401;
      body = loggedIn
        ? {
            user: {
              ...user,
              ...(method === "PUT" ? request.postDataJSON() : {}),
            },
          }
        : { message: "Sign in" };
    } else if (path === "/auth/session") {
      status = admin ? 200 : 401;
      body = { authenticated: admin };
    } else if (path.startsWith("/users/me/bookmarks/")) body = { saved: false };
    else if (path.startsWith("/users/me/reactions/")) body = { type: null };
    else if (path.startsWith("/users/me/comments/") && method === "POST")
      body = {
        comment: {
          _id: "comment-test",
          content: request.postDataJSON().content,
          user: { _id: user.id, name: user.name },
        },
      };
    else if (path.startsWith("/users/me/")) body = { items: [] };
    else if (path.endsWith("/comments")) body = { items: [] };
    else if (path.endsWith("/reactions")) body = { up: 1, down: 0 };
    else if (path.startsWith("/blogs"))
      body =
        path === "/blogs" || path.endsWith("/admin/all")
          ? empty
            ? []
            : [
                blog,
                {
                  ...blog,
                  _id: "second",
                  slug: "second",
                  title: "Node systems",
                  tags: ["Node"],
                  createdAt: "2025-01-01",
                },
              ]
          : blog;
    else if (path.startsWith("/projects")) {
      const item = {
        ...blog,
        title: "Interface study",
        category: "Web",
        technologies: ["React", "Node.js"],
        demoUrl: "https://example.test/demo",
        repositoryUrl: "https://example.test/repo",
      };
      body =
        path === "/projects" || path.endsWith("/admin/all")
          ? empty
            ? []
            : [item]
          : item;
    } else if (path.startsWith("/profiles")) {
      const item = {
        ...blog,
        title: "GitHub",
        url: "https://example.test/profile",
        category: "Code",
      };
      body =
        path === "/profiles" || path.endsWith("/admin/all")
          ? empty
            ? []
            : [item]
          : item;
    } else if (/^\/(books|courses)/.test(path)) {
      const item = {
        ...blog,
        title: "Learning resource",
        category: "Development",
        isFree: true,
        price: 0,
        currency: "USD",
        level: "Beginner",
        author: "Adil Hassan",
        enrollmentUrl: "https://example.test/course",
        purchaseUrl: "https://example.test/book",
      };
      body =
        path.split("/").length === 2 || path.endsWith("/admin/all")
          ? empty
            ? []
            : [item]
          : item;
    } else if (path === "/send-email") body = { message: "Sent" };
    await route.fulfill({
      status,
      contentType: "application/json",
      body: JSON.stringify(body),
    });
  });
  return calls;
}
