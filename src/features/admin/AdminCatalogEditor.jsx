import { apiFetch } from "../../services/apiClient";
import LoadingSkeleton from "../../components/ui/LoadingSkeleton";
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import AdminSidebar from "./AdminSidebar";
import SEOHead from "../../components/seo/SEOHead";
import API_BASE_URL from "../../lib/api";

const defaults = {
  courses: {
    title: "",
    description: "",
    content: "",
    image: "",
    category: "",
    instructor: "Adil Hassan",
    level: "All levels",
    duration: "",
    tags: "",
    isFree: true,
    price: 0,
    currency: "USD",
    enrollmentUrl: "",
    isPublished: false,
  },
  books: {
    title: "",
    description: "",
    content: "",
    coverImage: "",
    category: "",
    author: "Adil Hassan",
    publisher: "",
    isbn: "",
    pageCount: "",
    language: "English",
    tags: "",
    isFree: true,
    price: 0,
    currency: "USD",
    purchaseUrl: "",
    previewUrl: "",
    isPublished: false,
  },
};

const commonFields = [
  { name: "title", label: "Title", required: true, maxLength: 160 },
  {
    name: "description",
    label: "Short description",
    required: true,
    multiline: true,
    maxLength: 600,
  },
  { name: "category", label: "Category" },
  {
    name: "content",
    label: "Full details / learning outcomes",
    multiline: true,
    maxLength: 50000,
  },
  { name: "tags", label: "Tags (comma separated)" },
];

const typeFields = {
  courses: [
    { name: "image", label: "Course image URL", type: "url" },
    { name: "instructor", label: "Instructor" },
    {
      name: "level",
      label: "Level",
      type: "select",
      options: ["Beginner", "Intermediate", "Advanced", "All levels"],
    },
    { name: "duration", label: "Duration" },
    { name: "enrollmentUrl", label: "Enrollment or purchase URL", type: "url" },
  ],
  books: [
    { name: "coverImage", label: "Book cover URL", type: "url" },
    { name: "author", label: "Author" },
    { name: "publisher", label: "Publisher" },
    { name: "isbn", label: "ISBN" },
    { name: "pageCount", label: "Page count", type: "number", min: 1 },
    { name: "language", label: "Language" },
    { name: "previewUrl", label: "Preview URL", type: "url" },
    { name: "purchaseUrl", label: "Purchase or download URL", type: "url" },
  ],
};

export default function AdminCatalogEditor({ type }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = Boolean(id);
  const singular = type === "courses" ? "course" : "book";
  const [form, setForm] = useState(() => ({ ...defaults[type] }));
  const [loadedKey, setLoadedKey] = useState(isEditing ? "" : `${type}:new`);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const loading = isEditing && loadedKey !== `${type}:${id}`;

  useEffect(() => {
    if (!isEditing) return undefined;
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
          ...defaults[type],
          ...data,
          tags: Array.isArray(data.tags) ? data.tags.join(", ") : "",
        });
      })
      .catch((loadError) => {
        if (loadError.name !== "AbortError") setError(loadError.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoadedKey(`${type}:${id}`);
      });
    return () => controller.abort();
  }, [id, isEditing, singular, type]);

  function change(event) {
    const { name, value, type: inputType, checked } = event.target;
    setForm((current) => ({
      ...current,
      [name]: inputType === "checkbox" ? checked : value,
    }));
  }

  async function submit(event) {
    event.preventDefault();
    if (saving) return;
    setError("");
    if (!form.isFree && Number(form.price) <= 0)
      return setError(
        "Enter a price greater than zero, or mark this item as free.",
      );
    setSaving(true);
    try {
      const response = await apiFetch(
        `${API_BASE_URL}/${type}${isEditing ? `/${id}` : ""}`,
        {
          method: isEditing ? "PUT" : "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...form,
            price: form.isFree ? 0 : Number(form.price),
            pageCount: form.pageCount ? Number(form.pageCount) : undefined,
            tags: form.tags
              .split(",")
              .map((tag) => tag.trim())
              .filter(Boolean),
          }),
        },
      );
      const data = await response.json().catch(() => ({}));
      if (!response.ok)
        throw new Error(data.message || `Could not save ${singular}.`);
      navigate(`/admin/${type}`);
    } catch (saveError) {
      setError(saveError.message || `Could not save ${singular}.`);
    } finally {
      setSaving(false);
    }
  }

  const fields = [...commonFields, ...typeFields[type]];
  return (
    <>
      <SEOHead
        title={`${isEditing ? "Edit" : "Add"} ${singular} | Admin`}
        noindex
      />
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
          <div className="mb-8">
            <Link
              to={`/admin/${type}`}
              className="text-sm font-semibold text-accent dark:text-accent-dark"
            >
              ← Back to {type}
            </Link>
            <span> </span>
            <p className="section-eyebrow mt-6">Content management</p>
            <h1 className="text-3xl font-extrabold text-ink dark:text-ink-dark">
              {isEditing ? "Edit" : "Add"} {singular}
            </h1>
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
          ) : (
            <form
              onSubmit={submit}
              className="card max-w-3xl space-y-6 p-6 md:p-8"
            >
              {fields.map((field) => {
                const publishLinkRequired =
                  form.isPublished &&
                  field.name ===
                    (type === "courses" ? "enrollmentUrl" : "purchaseUrl");
                return (
                  <div key={field.name}>
                    <label htmlFor={field.name} className="field-label">
                      {field.label}
                      {field.required || publishLinkRequired ? " *" : ""}
                    </label>
                    {field.multiline ? (
                      <textarea
                        id={field.name}
                        name={field.name}
                        value={form[field.name] || ""}
                        onChange={change}
                        required={field.required}
                        maxLength={
                          field.name === "content" && type === "books"
                            ? 20000
                            : field.maxLength
                        }
                        rows={field.name === "content" ? 9 : 3}
                        className="field-input"
                      />
                    ) : field.type === "select" ? (
                      <select
                        id={field.name}
                        name={field.name}
                        value={form[field.name] || ""}
                        onChange={change}
                        className="field-input"
                      >
                        {field.options.map((option) => (
                          <option key={option}>{option}</option>
                        ))}
                      </select>
                    ) : (
                      <input
                        id={field.name}
                        name={field.name}
                        type={field.type || "text"}
                        value={form[field.name] ?? ""}
                        onChange={change}
                        required={field.required || publishLinkRequired}
                        maxLength={
                          field.name === "content" && type === "books"
                            ? 20000
                            : field.maxLength
                        }
                        min={field.min}
                        step={field.type === "number" ? "1" : undefined}
                        className="field-input"
                      />
                    )}
                  </div>
                );
              })}
              <div className="grid gap-5 sm:grid-cols-3">
                <div>
                  <label htmlFor="currency" className="field-label">
                    Currency code
                  </label>
                  <input
                    id="currency"
                    name="currency"
                    value={form.currency}
                    onChange={change}
                    maxLength={3}
                    className="field-input"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="price" className="field-label">
                    Price
                  </label>
                  <input
                    id="price"
                    name="price"
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.isFree ? 0 : form.price}
                    onChange={change}
                    disabled={form.isFree}
                    className="field-input disabled:opacity-60"
                  />
                </div>
              </div>
              <label className="flex items-start gap-3 rounded-xl border border-border p-4 text-sm dark:border-border-dark">
                <input
                  type="checkbox"
                  name="isFree"
                  checked={form.isFree}
                  onChange={change}
                  className="mt-1 accent-accent"
                />
                <span>
                  <span className="block font-semibold">Free item</span>
                  <span className="mt-1 block text-xs text-ink-muted dark:text-ink-dark-muted">
                    Uncheck to set a price. Purchases and payments are handled
                    by the link you provide.
                  </span>
                </span>
              </label>
              <label className="flex items-center gap-3 rounded-xl border border-border p-4 text-sm dark:border-border-dark">
                <input
                  type="checkbox"
                  name="isPublished"
                  checked={form.isPublished}
                  onChange={change}
                  className="accent-accent"
                />
                <span>
                  <span className="block font-semibold">
                    Publish this {singular}
                  </span>
                  <span className="mt-1 block text-xs text-ink-muted dark:text-ink-dark-muted">
                    Drafts are visible only in the admin panel.
                  </span>
                </span>
              </label>
              <div className="flex flex-wrap gap-3 pt-2">
                <button type="submit" disabled={saving} className="btn-primary">
                  {saving
                    ? "Saving…"
                    : isEditing
                      ? "Save changes"
                      : `Create ${singular}`}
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
