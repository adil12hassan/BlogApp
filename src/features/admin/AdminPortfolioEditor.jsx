import { apiFetch } from "../../services/apiClient";
import LoadingSkeleton from "../../components/ui/LoadingSkeleton";
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import AdminSidebar from "./AdminSidebar";
import SEOHead from "../../components/seo/SEOHead";
import API_BASE_URL from "../../lib/api";

const initial = {
  projects: {
    title: "",
    description: "",
    content: "",
    image: "",
    category: "Website",
    technologies: "",
    demoUrl: "",
    repositoryUrl: "",
    sortOrder: 0,
    isPublished: false,
  },
  profiles: {
    title: "",
    description: "",
    category: "Profile",
    url: "",
    icon: "fa-solid fa-link",
    sortOrder: 0,
    isPublished: false,
  },
};

const fields = {
  projects: [
    ["title", "Project name", "text", true],
    ["description", "Short description", "textarea", true],
    ["category", "Category", "text"],
    ["content", "Project details", "textarea"],
    ["image", "Image URL", "url"],
    ["technologies", "Technologies (comma separated)", "text"],
    ["demoUrl", "Live demo URL", "url"],
    ["repositoryUrl", "Repository URL", "url"],
    ["sortOrder", "Display order", "number"],
  ],
  profiles: [
    ["title", "Platform name", "text", true],
    ["description", "Description", "textarea", true],
    ["category", "Category", "text"],
    ["url", "Profile URL", "url", true],
    ["icon", "Font Awesome icon class", "text"],
    ["sortOrder", "Display order", "number"],
  ],
};

export default function AdminPortfolioEditor({ type }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const editing = Boolean(id);
  const singular = type === "projects" ? "project" : "profile";
  const [form, setForm] = useState(() => ({ ...initial[type] }));
  const [loading, setLoading] = useState(editing);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!editing) return undefined;
    const controller = new AbortController();
    apiFetch(`${API_BASE_URL}/${type}/${id}`, {
      credentials: "include",
      signal: controller.signal,
    })
      .then(async (response) => {
        const data = await response.json().catch(() => ({}));
        if (!response.ok)
          throw new Error(data.message || `Could not load ${singular}.`);
        setForm({
          ...initial[type],
          ...data,
          technologies: Array.isArray(data.technologies)
            ? data.technologies.join(", ")
            : "",
        });
      })
      .catch((loadError) => {
        if (loadError.name !== "AbortError") setError(loadError.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [editing, id, singular, type]);

  function onChange(event) {
    const { name, value, checked, type: inputType } = event.target;
    setForm((current) => ({
      ...current,
      [name]: inputType === "checkbox" ? checked : value,
    }));
  }

  async function submit(event) {
    event.preventDefault();
    if (saving) return;
    setError("");
    if (
      type === "projects" &&
      form.isPublished &&
      !form.demoUrl &&
      !form.repositoryUrl
    )
      return setError("Add a live demo or repository link before publishing.");
    setSaving(true);
    try {
      const payload = {
        ...form,
        sortOrder: Number(form.sortOrder),
        ...(type === "projects"
          ? {
              technologies: form.technologies
                .split(",")
                .map((value) => value.trim())
                .filter(Boolean),
            }
          : {}),
      };
      const response = await apiFetch(
        `${API_BASE_URL}/${type}${editing ? `/${id}` : ""}`,
        {
          method: editing ? "PUT" : "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const data = await response.json().catch(() => ({}));
      if (!response.ok)
        throw new Error(data.message || `Could not save ${singular}.`);
      navigate(`/admin/${type}`);
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <SEOHead
        title={`${editing ? "Edit" : "Add"} ${singular} | Admin`}
        noindex
      />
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
          <Link
            to={`/admin/${type}`}
            className="text-sm font-semibold text-accent dark:text-accent-dark"
          >
            ← Back to {type}
          </Link>
          <p className="section-eyebrow mt-6">Portfolio management</p>
          <h1 className="mb-8 text-3xl font-extrabold">
            {editing ? "Edit" : "Add"} {singular}
          </h1>
          {error && (
            <p
              role="alert"
              className="mb-6 rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-600"
            >
              {error}
            </p>
          )}
          {loading ? (
            <LoadingSkeleton />
          ) : (
            <form
              onSubmit={submit}
              className="card max-w-3xl space-y-5 p-6 md:p-8"
            >
              {fields[type].map(([name, label, inputType, required]) => (
                <div key={name}>
                  <label htmlFor={name} className="field-label">
                    {label}
                    {required ? " *" : ""}
                  </label>
                  {inputType === "textarea" ? (
                    <textarea
                      id={name}
                      name={name}
                      value={form[name] || ""}
                      onChange={onChange}
                      required={required}
                      rows={name === "content" ? 8 : 3}
                      className="field-input"
                    />
                  ) : (
                    <input
                      id={name}
                      name={name}
                      type={inputType}
                      min={inputType === "number" ? "0" : undefined}
                      value={form[name] ?? ""}
                      onChange={onChange}
                      required={required}
                      className="field-input"
                    />
                  )}
                </div>
              ))}
              <label className="flex items-center gap-3 rounded-xl border border-border p-4 text-sm dark:border-border-dark">
                <input
                  type="checkbox"
                  name="isPublished"
                  checked={form.isPublished}
                  onChange={onChange}
                />
                Publish publicly
              </label>
              <div className="flex gap-3">
                <button disabled={saving} className="btn-primary">
                  {saving ? "Saving…" : "Save changes"}
                </button>
                <Link to={`/admin/${type}`} className="btn-outline">
                  Cancel
                </Link>
              </div>
            </form>
          )}
        </main>
      </div>
    </>
  );
}
