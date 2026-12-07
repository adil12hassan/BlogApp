import { apiFetch } from "../../services/apiClient";
import LoadingSkeleton from "../../components/ui/LoadingSkeleton";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AdminSidebar from "./AdminSidebar";
import API_BASE_URL from "../../lib/api";
import SEOHead from "../../components/seo/SEOHead";

export default function AdminBlogManager() {
  const [blogs, setBlogs] = useState([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  useEffect(() => {
    apiFetch(`${API_BASE_URL}/blogs/admin/all`, { credentials: "include" })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok)
          throw new Error(data.message || "Failed to load blogs.");
        setBlogs(Array.isArray(data) ? data : []);
      })
      .catch((fetchError) =>
        setError(fetchError.message || "Could not connect to the server."),
      )
      .finally(() => setLoading(false));
  }, []);
  async function removeBlog(id) {
    if (!window.confirm("Delete this blog permanently?")) return;
    try {
      const response = await apiFetch(`${API_BASE_URL}/blogs/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to delete blog.");
      setBlogs((items) => items.filter((item) => item._id !== id));
    } catch (deleteError) {
      window.alert(deleteError.message);
    }
  }
  return (
    <>
      <SEOHead title="All Blogs · Admin" noindex />
      <div className="lg:hidden flex items-center justify-between px-5 py-4 bg-surface-soft dark:bg-surface-dark-soft border-b border-border dark:border-border-dark sticky top-0 z-40">
        <span className="font-extrabold text-ink dark:text-ink-dark">
          Hassan
        </span>
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          aria-label="Toggle sidebar"
        >
          <i className={`fa-solid ${sidebarOpen ? "fa-xmark" : "fa-bars"}`} />
        </button>
      </div>
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      <div className="flex min-h-screen bg-surface dark:bg-surface-dark">
        <div
          className={`fixed lg:sticky top-0 left-0 h-screen w-64 z-50 transform transition-transform duration-300 lg:translate-x-0 ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}
        >
          <AdminSidebar onClose={() => setSidebarOpen(false)} />
        </div>
        <main className="flex-1 min-w-0 p-6 md:p-10">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-sm font-semibold text-accent dark:text-accent-dark mb-2">
                CONTENT LIBRARY
              </p>
              <h1 className="text-3xl font-extrabold text-ink dark:text-ink-dark">
                All Blogs
              </h1>
              <p className="text-ink-soft dark:text-ink-dark-soft mt-2">
                {blogs.length} posts ·{" "}
                {blogs.filter((blog) => blog.isPublished).length} published ·{" "}
                {blogs.filter((blog) => !blog.isPublished).length} drafts
              </p>
            </div>
            <Link to="/admin/blog/new" className="btn-primary">
              <i className="fa-solid fa-plus mr-2" />
              New blog
            </Link>
          </div>
          {error && (
            <p
              role="alert"
              className="mb-5 rounded-lg bg-red-500/10 text-red-600 px-4 py-3"
            >
              {error}
            </p>
          )}
          <label className="block mb-5 max-w-md">
            <span className="field-label">Search posts</span>
            <input
              className="field-input"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search titles or tags"
            />
          </label>
          {loading ? (
            <LoadingSkeleton />
          ) : blogs.length === 0 ? (
            <div className="card p-10 text-center">
              <p className="text-ink-soft dark:text-ink-dark-soft mb-4">
                No blogs yet.
              </p>
              <Link to="/admin/blog/new" className="btn-primary">
                Create your first blog
              </Link>
            </div>
          ) : (
            <div className="card overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border dark:border-border-dark text-left text-xs uppercase tracking-wider text-ink-muted">
                    <th className="px-5 py-3">Title</th>
                    <th className="px-5 py-3">Tags</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3">Updated</th>
                    <th className="px-5 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {blogs
                    .filter((blog) =>
                      [blog.title, ...(blog.tags || [])]
                        .join(" ")
                        .toLowerCase()
                        .includes(query.toLowerCase()),
                    )
                    .map((blog) => (
                      <tr
                        key={blog._id}
                        className="border-b border-border dark:border-border-dark last:border-0"
                      >
                        <td className="px-5 py-4 font-medium text-ink dark:text-ink-dark">
                          {blog.title}
                        </td>
                        <td className="px-5 py-4 text-ink-soft dark:text-ink-dark-soft">
                          {Array.isArray(blog.tags)
                            ? blog.tags.join(", ")
                            : blog.tags}
                        </td>
                        <td className="px-5 py-4">
                          <span
                            className={`inline-block px-2.5 py-1 rounded-full text-xs font-semibold ${blog.isPublished ? "bg-emerald-500/10 text-emerald-600" : "bg-amber-500/10 text-amber-600"}`}
                          >
                            {blog.isPublished ? "Published" : "Draft"}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-ink-soft dark:text-ink-dark-soft">
                          {new Date(
                            blog.updatedAt || blog.createdAt,
                          ).toLocaleDateString()}
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <Link
                              to={`/admin/blog/edit/${blog._id}`}
                              className="text-accent font-medium hover:underline"
                            >
                              Edit
                            </Link>
                            <button
                              className="text-red-500 font-medium hover:underline"
                              onClick={() => removeBlog(blog._id)}
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          )}
        </main>
      </div>
    </>
  );
}
