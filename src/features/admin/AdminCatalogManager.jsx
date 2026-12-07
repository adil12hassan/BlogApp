import { apiFetch } from "../../services/apiClient";
import LoadingSkeleton from "../../components/ui/LoadingSkeleton";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AdminSidebar from "./AdminSidebar";
import SEOHead from "../../components/seo/SEOHead";
import API_BASE_URL from "../../lib/api";

const labels = { courses: "Courses", books: "Books" };

export default function AdminCatalogManager({ type }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const singular = type === "courses" ? "course" : "book";

  useEffect(() => {
    const controller = new AbortController();
    apiFetch(`${API_BASE_URL}/${type}/admin/all`, {
      credentials: "include",
      signal: controller.signal,
    })
      .then(async (response) => {
        const data = await response.json().catch(() => []);
        if (!response.ok)
          throw new Error(data.message || `Could not load ${type}.`);
        setItems(Array.isArray(data) ? data : []);
      })
      .catch((loadError) => {
        if (loadError.name !== "AbortError")
          setError(loadError.message || `Could not load ${type}.`);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [type]);

  async function loadItems() {
    setLoading(true);
    setError("");
    try {
      const response = await apiFetch(`${API_BASE_URL}/${type}/admin/all`, {
        credentials: "include",
      });
      const data = await response.json().catch(() => []);
      if (!response.ok)
        throw new Error(data.message || `Could not load ${type}.`);
      setItems(Array.isArray(data) ? data : []);
    } catch (loadError) {
      setError(loadError.message || `Could not load ${type}.`);
    } finally {
      setLoading(false);
    }
  }

  async function removeItem(item) {
    if (!window.confirm(`Delete “${item.title}”? This cannot be undone.`))
      return;
    try {
      const response = await apiFetch(`${API_BASE_URL}/${type}/${item._id}`, {
        method: "DELETE",
        credentials: "include",
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok)
        throw new Error(data.message || `Could not delete ${singular}.`);
      setItems((current) => current.filter((entry) => entry._id !== item._id));
    } catch (deleteError) {
      setError(deleteError.message || `Could not delete ${singular}.`);
    }
  }

  async function togglePublish(item) {
    try {
      const response = await apiFetch(`${API_BASE_URL}/${type}/${item._id}`, {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPublished: !item.isPublished }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok)
        throw new Error(data.message || `Could not update ${singular}.`);
      setItems((current) =>
        current.map((entry) => (entry._id === item._id ? data : entry)),
      );
    } catch (updateError) {
      setError(updateError.message || `Could not update ${singular}.`);
    }
  }

  return (
    <>
      <SEOHead title={`Manage ${labels[type]} | Admin`} noindex />
      <div className="flex min-h-screen flex-col bg-surface dark:bg-surface-dark lg:flex-row">
        {sidebarOpen && (
          <button
            aria-label="Close admin menu"
            className="fixed inset-0 z-40 bg-black/50 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}
        <div
          className={`fixed inset-y-0 left-0 z-50 h-screen w-64 shrink-0 transition-transform lg:sticky lg:top-0 lg:block lg:translate-x-0 ${sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}
        >
          <AdminSidebar onClose={() => setSidebarOpen(false)} />
        </div>
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-border bg-surface-soft px-5 py-3 dark:border-border-dark dark:bg-surface-dark-soft lg:hidden">
          <span className="font-extrabold text-ink dark:text-ink-dark">
            Hassan Admin
          </span>
          <button
            className="grid h-10 w-10 place-items-center"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open admin menu"
          >
            <i className="fa-solid fa-bars" />
          </button>
        </header>
        <main className="min-w-0 flex-1 p-5 md:p-10">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="section-eyebrow">Content management</p>
              <h1 className="text-3xl font-extrabold text-ink dark:text-ink-dark">
                {labels[type]}
              </h1>
              <p className="mt-2 text-sm text-ink-muted dark:text-ink-dark-muted">
                Create, update, publish, and remove your {type}.
              </p>
            </div>
            <Link to={`/admin/${type}/new`} className="btn-primary">
              + Add New {singular}
            </Link>
          </div>
          {error && (
            <div
              role="alert"
              className="mb-6 rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-600 dark:text-red-400"
            >
              {error}
            </div>
          )}
          {loading ? (
            <LoadingSkeleton />
          ) : items.length === 0 ? (
            <div className="card p-10 text-center">
              <h2 className="text-xl font-bold">No {type} yet</h2>
              <p className="mt-2 text-sm text-ink-muted dark:text-ink-dark-muted">
                Add your first {singular} to get started.
              </p>
              <Link to={`/admin/${type}/new`} className="btn-primary mt-5">
                + Add New {singular}
              </Link>
            </div>
          ) : (
            <div className="card overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-border text-xs uppercase tracking-wider text-ink-muted dark:border-border-dark">
                    <th className="px-5 py-4">Title</th>
                    <th className="px-5 py-4">Category</th>
                    <th className="px-5 py-4">Price</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item) => (
                    <tr
                      key={item._id}
                      className="border-b border-border last:border-0 dark:border-border-dark"
                    >
                      <td className="min-w-52 px-5 py-4 font-semibold text-ink dark:text-ink-dark">
                        {item.title}
                        <p className="mt-1 text-xs font-normal text-ink-muted">
                          /{type}/{item.slug}
                        </p>
                      </td>
                      <td className="px-5 py-4 text-ink-soft dark:text-ink-dark-soft">
                        {item.category || "—"}
                      </td>
                      <td className="px-5 py-4">
                        {item.isFree
                          ? "Free"
                          : `${item.currency || "USD"} ${item.price}`}
                      </td>
                      <td className="px-5 py-4">
                        <button
                          onClick={() => togglePublish(item)}
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${item.isPublished ? "bg-emerald-500/10 text-emerald-600" : "bg-amber-500/10 text-amber-600"}`}
                          aria-label={`Click to ${item.isPublished ? "unpublish" : "publish"} ${item.title}`}
                        >
                          {item.isPublished ? "Published" : "Draft"}
                        </button>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <Link
                            to={`/admin/${type}/${item._id}/edit`}
                            className="font-semibold text-accent hover:underline dark:text-accent-dark"
                          >
                            Edit
                          </Link>
                          <button
                            onClick={() => removeItem(item)}
                            className="font-semibold text-red-500 hover:underline"
                          >
                            Delete
                          </button>
                          {item.isPublished && (
                            <Link
                              to={`/${type}/${item.slug}`}
                              target="_blank"
                              rel="noreferrer"
                              className="text-ink-muted hover:underline"
                            >
                              View
                            </Link>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {!loading && (
            <p className="mt-4 text-xs text-ink-muted dark:text-ink-dark-muted">
              {items.length} {items.length === 1 ? singular : type} total ·{" "}
              {items.filter((item) => item.isPublished).length} published
            </p>
          )}
          <button
            onClick={loadItems}
            className="btn-outline mt-5 !px-4 !py-2 text-xs"
          >
            Refresh
          </button>
        </main>
      </div>
    </>
  );
}
