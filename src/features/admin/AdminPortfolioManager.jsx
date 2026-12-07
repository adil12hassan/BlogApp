import { apiFetch } from "../../services/apiClient";
import { safeUrl } from "../../lib/safeContent";
import LoadingSkeleton from "../../components/ui/LoadingSkeleton";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AdminSidebar from "./AdminSidebar";
import SEOHead from "../../components/seo/SEOHead";
import API_BASE_URL from "../../lib/api";

const titles = { projects: "Projects", profiles: "Profiles" };

export default function AdminPortfolioManager({ type }) {
  const [items, setItems] = useState([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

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
        if (loadError.name !== "AbortError") setError(loadError.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [type]);

  async function update(item, changes) {
    try {
      const response = await apiFetch(`${API_BASE_URL}/${type}/${item._id}`, {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(changes),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok)
        throw new Error(data.message || "Could not update item.");
      setItems((current) =>
        current.map((entry) => (entry._id === item._id ? data : entry)),
      );
      setError("");
    } catch (updateError) {
      setError(updateError.message);
    }
  }

  async function remove(item) {
    if (!window.confirm(`Delete “${item.title}”? This cannot be undone.`))
      return;
    try {
      const response = await apiFetch(`${API_BASE_URL}/${type}/${item._id}`, {
        method: "DELETE",
        credentials: "include",
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok)
        throw new Error(data.message || "Could not delete item.");
      setItems((current) => current.filter((entry) => entry._id !== item._id));
    } catch (deleteError) {
      setError(deleteError.message);
    }
  }

  return (
    <>
      <SEOHead title={`Manage ${titles[type]} | Admin`} noindex />
      <div className="flex min-h-screen flex-col bg-surface dark:bg-surface-dark lg:flex-row">
        {menuOpen && (
          <button
            aria-label="Close admin menu"
            className="fixed inset-0 z-40 bg-black/50 lg:hidden"
            onClick={() => setMenuOpen(false)}
          />
        )}
        <div
          className={`fixed inset-y-0 left-0 z-50 h-screen w-64 shrink-0 transition-transform lg:sticky lg:top-0 lg:block lg:translate-x-0 ${menuOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}
        >
          <AdminSidebar onClose={() => setMenuOpen(false)} />
        </div>
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-border bg-surface-soft px-5 py-3 dark:border-border-dark dark:bg-surface-dark-soft lg:hidden">
          <span className="font-extrabold">Hassan Admin</span>
          <button
            onClick={() => setMenuOpen(true)}
            aria-label="Open admin menu"
            className="grid h-10 w-10 place-items-center"
          >
            <i className="fa-solid fa-bars" />
          </button>
        </header>
        <main className="min-w-0 flex-1 p-5 md:p-10">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="section-eyebrow">Portfolio management</p>
              <h1 className="text-3xl font-extrabold text-ink dark:text-ink-dark">
                {titles[type]}
              </h1>
              <p className="mt-2 text-sm text-ink-muted dark:text-ink-dark-muted">
                Manage what appears on the public {type} page.
              </p>
            </div>
            <Link to={`/admin/${type}/new`} className="btn-primary">
              + Add {type === "projects" ? "Project" : "Profile"}
            </Link>
          </div>
          {error && (
            <p
              role="alert"
              className="mb-6 rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-600"
            >
              {error}
            </p>
          )}
          <label className="block mb-5 max-w-md">
            <span className="field-label">Search {type}</span>
            <input
              className="field-input"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search title or category"
            />
          </label>
          {loading ? (
            <LoadingSkeleton />
          ) : items.length === 0 ? (
            <div className="card p-10 text-center">
              <p className="font-semibold">No {type} yet</p>
              <Link to={`/admin/${type}/new`} className="btn-primary mt-5">
                Add the first one
              </Link>
            </div>
          ) : (
            <div className="card overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-border text-xs uppercase tracking-wider text-ink-muted dark:border-border-dark">
                    <th className="px-5 py-4">Name</th>
                    <th className="px-5 py-4">Category</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {items
                    .filter((item) =>
                      [item.title, item.category]
                        .join(" ")
                        .toLowerCase()
                        .includes(query.toLowerCase()),
                    )
                    .map((item) => (
                      <tr
                        key={item._id}
                        className="border-b border-border last:border-0 dark:border-border-dark"
                      >
                        <td className="min-w-48 px-5 py-4 font-semibold">
                          {item.title}
                          <p className="mt-1 max-w-sm truncate text-xs font-normal text-ink-muted">
                            {item.description}
                          </p>
                        </td>
                        <td className="px-5 py-4">{item.category}</td>
                        <td className="px-5 py-4">
                          <button
                            onClick={() =>
                              update(item, { isPublished: !item.isPublished })
                            }
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${item.isPublished ? "bg-emerald-500/10 text-emerald-600" : "bg-amber-500/10 text-amber-600"}`}
                          >
                            {item.isPublished ? "Published" : "Draft"}
                          </button>
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <Link
                              to={`/admin/${type}/${item._id}/edit`}
                              className="font-semibold text-accent dark:text-accent-dark"
                            >
                              Edit
                            </Link>
                            <button
                              onClick={() => remove(item)}
                              className="font-semibold text-red-500"
                            >
                              Delete
                            </button>
                            {item.isPublished &&
                              safeUrl(
                                type === "projects"
                                  ? item.demoUrl || item.repositoryUrl
                                  : item.url,
                              ) && (
                                <a
                                  href={safeUrl(
                                    type === "projects"
                                      ? item.demoUrl || item.repositoryUrl
                                      : item.url,
                                  )}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-ink-muted"
                                >
                                  View
                                </a>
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
            <p className="mt-4 text-xs text-ink-muted">
              {items.length} total ·{" "}
              {items.filter((item) => item.isPublished).length} published
            </p>
          )}
        </main>
      </div>
    </>
  );
}
