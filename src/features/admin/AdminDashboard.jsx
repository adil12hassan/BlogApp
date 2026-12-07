import WorkspaceBanner from "../../components/ui/WorkspaceBanner";
import { apiFetch } from "../../services/apiClient";
import LoadingSkeleton from "../../components/ui/LoadingSkeleton";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AdminSidebar from "./AdminSidebar";
import SEOHead from "../../components/seo/SEOHead";
import API_BASE_URL from "../../lib/api";

const resources = [
  {
    key: "blogs",
    label: "Blog posts",
    path: "/admin/blogs",
    icon: "fa-regular fa-newspaper",
  },
  {
    key: "books",
    label: "Books",
    path: "/admin/books",
    icon: "fa-solid fa-book-open",
  },
  {
    key: "courses",
    label: "Courses",
    path: "/admin/courses",
    icon: "fa-solid fa-graduation-cap",
  },
  {
    key: "projects",
    label: "Projects",
    path: "/admin/projects",
    icon: "fa-solid fa-code",
  },
  {
    key: "profiles",
    label: "Profiles",
    path: "/admin/profiles",
    icon: "fa-solid fa-address-card",
  },
];

export default function AdminDashboard() {
  const [counts, setCounts] = useState({});
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    let active = true;
    const endpoints = [
      ...resources.map(({ key }) => [
        key,
        key === "blogs" ? "/blogs/admin/all" : `/${key}/admin/all`,
      ]),
    ];
    Promise.all(
      endpoints.map(async ([key, path]) => {
        const response = await apiFetch(`${API_BASE_URL}${path}`, {
          credentials: "include",
        });
        const data = await response.json().catch(() => []);
        if (!response.ok)
          throw new Error(data.message || `Could not load ${key}.`);
        return [key, Array.isArray(data) ? data : []];
      }),
    )
      .then((results) => {
        if (!active) return;
        const collections = Object.fromEntries(results);
        setCounts(
          Object.fromEntries(
            Object.entries(collections).map(([key, items]) => [
              key,
              {
                total: items.length,
                published: items.filter((item) => item.isPublished).length,
                drafts: items.filter((item) => !item.isPublished).length,
              },
            ]),
          ),
        );
        setRecent(
          Object.entries(collections)
            .flatMap(([type, items]) =>
              items.map((item) => ({ ...item, type })),
            )
            .sort(
              (a, b) =>
                new Date(b.updatedAt || b.createdAt || 0) -
                new Date(a.updatedAt || a.createdAt || 0),
            )
            .slice(0, 6),
        );
      })
      .catch((fetchError) => {
        if (active)
          setError(
            fetchError.message || "Could not load your content overview.",
          );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const total = Object.values(counts).reduce(
    (sum, item) => sum + item.total,
    0,
  );
  const published = Object.values(counts).reduce(
    (sum, item) => sum + item.published,
    0,
  );
  const drafts = Object.values(counts).reduce(
    (sum, item) => sum + item.drafts,
    0,
  );

  return (
    <>
      <SEOHead title="Admin Overview" noindex />
      <div className="lg:hidden flex items-center justify-between px-5 py-4 bg-surface-soft dark:bg-surface-dark-soft border-b border-border dark:border-border-dark sticky top-0 z-40">
        <span className="font-extrabold text-ink dark:text-ink-dark">
          Hassan
        </span>
        <button
          className="grid h-9 w-9 place-items-center"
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
      <div className="studio-surface flex min-h-screen bg-surface dark:bg-surface-dark">
        <div
          className={`fixed lg:sticky top-0 left-0 h-screen w-64 z-50 transform transition-transform duration-300 lg:translate-x-0 ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}
        >
          <AdminSidebar onClose={() => setSidebarOpen(false)} />
        </div>
        <main className="workspace-content flex-1 min-w-0 p-6 md:p-10">
          <header className="flex flex-wrap items-end justify-between gap-5 mb-8">
            <div>
              <p className="text-sm font-semibold text-accent dark:text-accent-dark mb-2">
                YOUR CONTENT STUDIO
              </p>
              <h1 className="text-3xl md:text-4xl font-extrabold text-ink dark:text-ink-dark">
                Overview
              </h1>
              <p className="text-ink-soft dark:text-ink-dark-soft mt-2">
                A quick look at everything published and in progress.
              </p>
            </div>
            <Link to="/admin/blog/new" className="btn-primary">
              <i className="fa-solid fa-plus mr-2" />
              Write a blog
            </Link>
          </header>
          <WorkspaceBanner studio />
          {error && (
            <div
              role="alert"
              className="mb-6 rounded-xl bg-red-500/10 text-red-600 px-4 py-3"
            >
              {error} Counts may be incomplete.
            </div>
          )}
          <section
            className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8"
            aria-label="Publishing summary"
          >
            {[
              [
                "All items",
                total,
                "Across all content types",
                "fa-layer-group",
              ],
              [
                "Published",
                published,
                "Visible to visitors",
                "fa-earth-americas",
              ],
              ["Drafts", drafts, "Only you can see these", "fa-pen-to-square"],
            ].map(([label, value, hint, icon]) => (
              <div key={label} className="card activity-card p-5 md:p-6">
                <div className="flex justify-between items-start">
                  <span className="text-sm font-medium text-ink-soft dark:text-ink-dark-soft">
                    {label}
                  </span>
                  <i
                    className={`fa-solid ${icon} text-accent dark:text-accent-dark`}
                  />
                </div>
                <p className="text-4xl font-extrabold text-ink dark:text-ink-dark mt-3">
                  {loading || error ? "—" : value}
                </p>
                <p className="text-xs text-ink-muted dark:text-ink-dark-muted mt-1">
                  {hint}
                </p>
              </div>
            ))}
          </section>
          <section className="mb-9">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-xl font-bold text-ink dark:text-ink-dark">
                  Content library
                </h2>
                <p className="text-sm text-ink-muted dark:text-ink-dark-muted mt-1">
                  Open a section to publish or edit items.
                </p>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {resources.map((resource) => {
                const stat = counts[resource.key];
                return (
                  <Link
                    key={resource.key}
                    to={resource.path}
                    className="card library-card p-5 transition-transform hover:-translate-y-1"
                  >
                    <div className="flex items-start justify-between">
                      <span className="grid h-11 w-11 place-items-center rounded-xl bg-accent-soft dark:bg-accent-dark-soft text-accent dark:text-accent-dark">
                        <i className={resource.icon} />
                      </span>
                      <i className="fa-solid fa-arrow-up-right-from-square text-xs text-ink-muted" />
                    </div>
                    <h3 className="font-bold text-ink dark:text-ink-dark mt-4">
                      {resource.label}
                    </h3>
                    <p className="text-sm text-ink-soft dark:text-ink-dark-soft mt-1">
                      {loading
                        ? "Loading counts…"
                        : error
                          ? "Counts unavailable"
                          : `${stat?.total ?? 0} total · ${stat?.published ?? 0} published · ${stat?.drafts ?? 0} drafts`}
                    </p>
                  </Link>
                );
              })}
            </div>
          </section>
          <section>
            <div className="flex justify-between items-end gap-4 mb-4">
              <div>
                <h2 className="text-xl font-bold text-ink dark:text-ink-dark">
                  Recently updated
                </h2>
                <p className="text-sm text-ink-muted dark:text-ink-dark-muted mt-1">
                  The latest changes across your site.
                </p>
              </div>
              <Link
                to="/admin/blogs"
                className="text-sm font-semibold text-accent dark:text-accent-dark hover:underline"
              >
                Manage blogs
              </Link>
            </div>
            {loading ? (
              <LoadingSkeleton />
            ) : error ? (
              <p role="status" className="card p-6">
                Recent content is unavailable. Please refresh to try again.
              </p>
            ) : recent.length === 0 ? (
              <div className="card p-8 text-center text-ink-soft dark:text-ink-dark-soft">
                Nothing here yet. Start by writing a blog or adding a book or
                course.
              </div>
            ) : (
              <div className="card divide-y divide-border dark:divide-border-dark">
                {recent.map((item) => {
                  const resource = resources.find(
                    (entry) => entry.key === item.type,
                  );
                  const editPath =
                    item.type === "blogs"
                      ? `/admin/blog/edit/${item._id}`
                      : `/admin/${item.type}/${item._id}/edit`;
                  return (
                    <div
                      key={`${item.type}-${item._id}`}
                      className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-ink dark:text-ink-dark truncate">
                          {item.title}
                        </p>
                        <p className="text-xs text-ink-muted mt-1">
                          {resource?.label} ·{" "}
                          {new Date(
                            item.updatedAt || item.createdAt,
                          ).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span
                          className={`text-xs font-semibold ${item.isPublished ? "text-emerald-600" : "text-amber-600"}`}
                        >
                          {item.isPublished ? "Published" : "Draft"}
                        </span>
                        <Link
                          to={editPath}
                          className="text-sm font-semibold text-accent dark:text-accent-dark hover:underline"
                        >
                          Edit
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </main>
      </div>
    </>
  );
}
