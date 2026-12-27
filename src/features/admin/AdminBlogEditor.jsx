import { apiFetch } from "../../services/apiClient";
import LoadingSkeleton from "../../components/ui/LoadingSkeleton";
import { useState, useEffect } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import Navbar from "../../components/layout/Navbar";
import AdminSidebar from "./AdminSidebar";
import SEOHead from "../../components/seo/SEOHead";
import RichTextEditor from "../../components/ui/RichTextEditor";
import API_BASE_URL from "../../lib/api";
import ArticleBody from "../blog/ArticleBody";
import { safeUrl } from "../../lib/safeContent";

export default function AdminBlogEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPreview, setShowPreview] = useState(false);
  const [draftSavedAt, setDraftSavedAt] = useState(null);
  const draftKey = `blog-editor-draft-${id || "new"}`;
  const isEditMode = !!id;

  const [formData, setFormData] = useState(() => {
    const empty = {
      title: "",
      description: "",
      content: "",
      thumbnail: "",
      coverImage: "",
      tags: "",
      isPublished: false,
    };
    // Restore a locally auto-saved draft for a new post, so a closed tab
    // or a crashed browser never eats a half-written blog.
    if (!id) {
      try {
        const saved = window.localStorage.getItem(
          "blog-editor-draft-new",
        );
        const parsed = saved ? JSON.parse(saved) : null;
        if (parsed?.formData?.title || parsed?.formData?.content) {
          return { ...empty, ...parsed.formData };
        }
      } catch {
        /* local draft is best-effort only */
      }
    }
    return empty;
  });

  // Auto-save every change locally (debounced). Cleared after a
  // successful save to the server.
  useEffect(() => {
    if (!formData.title && !formData.content) return;
    const timer = window.setTimeout(() => {
      try {
        const savedAt = new Date().toISOString();
        window.localStorage.setItem(
          draftKey,
          JSON.stringify({ formData, savedAt }),
        );
        setDraftSavedAt(savedAt);
      } catch {
        /* storage full/unavailable: writing continues without autosave */
      }
    }, 800);
    return () => window.clearTimeout(timer);
  }, [formData, draftKey]);

  useEffect(() => {
    async function fetchBlog() {
      setLoading(true);
      try {
        const res = await apiFetch(`${API_BASE_URL}/blogs/${id}`, {
          credentials: "include",
        });
        const data = await res.json();
        if (res.ok) {
          setFormData({
            title: data.title || "",
            description: data.description || "",
            content: data.content || "",
            thumbnail: data.thumbnail || "",
            coverImage: data.coverImage || "",
            tags: Array.isArray(data.tags)
              ? data.tags.join(", ")
              : data.tags || "",
            isPublished: data.isPublished || false,
          });
        } else {
          setError(data.message || "Failed to fetch blog details");
        }
      } catch {
        setError("Could not connect to the server");
      } finally {
        setLoading(false);
      }
    }

    if (isEditMode) {
      fetchBlog();
    }
  }, [id, isEditMode]);

  function handleChange(e) {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === "checkbox" ? checked : value,
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (loading) return;
    setError("");
    if (!formData.content || formData.content === "<p></p>") {
      setError("Blog content cannot be empty.");
      return;
    }
    setLoading(true);

    try {
      const url = isEditMode
        ? `${API_BASE_URL}/blogs/${id}`
        : `${API_BASE_URL}/blogs`;
      const method = isEditMode ? "PUT" : "POST";

      const res = await apiFetch(url, {
        method: method,
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          ...formData,
          tags:
            typeof formData.tags === "string"
              ? formData.tags
                  .split(",")
                  .map((t) => t.trim())
                  .filter(Boolean)
              : formData.tags,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Failed to save blog");
        setLoading(false);
        return;
      }

      try {
        window.localStorage.removeItem(draftKey);
      } catch {
        /* ignore */
      }
      navigate("/admin/dashboard");
    } catch {
      setError("Server not reachable. Make sure backend is running.");
      setLoading(false);
    }
  }

  return (
    <>
      <SEOHead
        title={isEditMode ? "Edit Blog" : "New Blog Post"}
        noindex={true}
      />
      <Navbar />
      <div className="flex min-h-screen bg-surface dark:bg-surface-dark">
        <div className="hidden lg:block sticky top-0 h-screen w-64 shrink-0">
          <AdminSidebar />
        </div>

        <main className="flex-1 min-w-0 p-6 md:p-10">
          <h1 className="text-2xl font-bold text-ink dark:text-ink-dark">
            {isEditMode ? "Edit Blog" : "New Blog Post"}
          </h1>
          <p className="text-sm text-ink-soft dark:text-ink-dark-soft mt-1 mb-8">
            {isEditMode
              ? "Update your blog content below."
              : "Fill in the details to publish a new blog."}
          </p>

          {error && (
            <div className="mb-6 rounded-lg bg-red-500/10 text-red-600 dark:text-red-400 text-sm font-medium px-4 py-3">
              {error}
            </div>
          )}

          {loading && !formData.title && isEditMode ? (
            <LoadingSkeleton />
          ) : (
            <div className="card p-6 md:p-8 max-w-4xl">
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label className="field-label">Blog Title *</label>
                  <input
                    type="text"
                    name="title"
                    placeholder="e.g. How to Learn React in 30 Days"
                    value={formData.title}
                    onChange={handleChange}
                    required
                    className="field-input"
                  />
                </div>

                <div>
                  <label className="field-label">Short Description *</label>
                  <textarea
                    name="description"
                    placeholder="A brief summary of this blog post (shown in cards)"
                    value={formData.description}
                    onChange={handleChange}
                    required
                    className="field-input min-h-[90px]"
                  />
                  <p className="text-xs text-ink-muted dark:text-ink-dark-muted mt-1">
                    {formData.description.length} characters — around
                    120-160 reads best on cards and search results.
                  </p>
                </div>

                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="field-label !mb-0">Full Content *</label>
                    <div className="flex items-center gap-2">
                      {draftSavedAt && (
                        <span className="text-xs text-ink-muted dark:text-ink-dark-muted">
                          Draft auto-saved locally{" "}
                          {new Date(draftSavedAt).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => setShowPreview((v) => !v)}
                        className="btn-outline !px-3 !py-1.5 text-xs"
                      >
                        {showPreview ? "✏️ Back to writing" : "👁 Preview article"}
                      </button>
                    </div>
                  </div>
                  {showPreview ? (
                    <div className="rounded-xl border border-border dark:border-border-dark bg-white dark:bg-surface-dark-soft px-5 py-6 md:px-8">
                      <h1 className="text-3xl font-extrabold tracking-tight text-ink dark:text-ink-dark mb-3">
                        {formData.title || "Your title will appear here"}
                      </h1>
                      {formData.description && (
                        <p className="text-lg text-ink-soft dark:text-ink-dark-soft leading-relaxed mb-6">
                          {formData.description}
                        </p>
                      )}
                      {safeUrl(formData.coverImage || formData.thumbnail) && (
                        <img
                          src={safeUrl(formData.coverImage || formData.thumbnail)}
                          alt={formData.title || "Cover"}
                          className="w-full h-auto rounded-2xl mb-8"
                        />
                      )}
                      <article className="rich-text max-w-none">
                        {formData.content ? (
                          <ArticleBody html={formData.content} />
                        ) : (
                          <p className="text-ink-muted dark:text-ink-dark-muted">
                            Nothing to preview yet — write something first.
                          </p>
                        )}
                      </article>
                    </div>
                  ) : (
                  <RichTextEditor
                    value={formData.content}
                    onChange={(html) =>
                      setFormData((prev) => ({ ...prev, content: html }))
                    }
                    placeholder="Write your full blog content here…"
                  />
                  )}
                  {!formData.content && (
                    <p
                      className="text-xs text-red-500 mt-1 hidden"
                      id="content-required"
                    >
                      Content is required.
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label className="field-label">Thumbnail URL</label>
                    <input
                      type="text"
                      name="thumbnail"
                      placeholder="https://example.com/image.jpg"
                      value={formData.thumbnail}
                      onChange={handleChange}
                      className="field-input"
                    />
                  </div>
                  <div>
                    <label className="field-label">Cover Image URL</label>
                    <input
                      type="text"
                      name="coverImage"
                      placeholder="https://example.com/cover.jpg"
                      value={formData.coverImage}
                      onChange={handleChange}
                      className="field-input"
                    />
                  </div>
                </div>

                {safeUrl(formData.coverImage || formData.thumbnail) && (
                  <div>
                    <label className="field-label">Image preview</label>
                    <img
                      src={safeUrl(formData.coverImage || formData.thumbnail)}
                      alt="Cover preview"
                      className="w-full max-h-56 object-cover rounded-xl border border-border dark:border-border-dark"
                    />
                  </div>
                )}

                <div>
                  <label className="field-label">Tags (comma separated)</label>
                  <input
                    type="text"
                    name="tags"
                    placeholder="React, JavaScript, Tutorial"
                    value={formData.tags}
                    onChange={handleChange}
                    className="field-input"
                  />
                </div>

                <div>
                  <label className="field-label">Visibility</label>
                  <div className="flex items-center gap-3">
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        name="isPublished"
                        checked={formData.isPublished}
                        onChange={handleChange}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-border dark:bg-border-dark rounded-full peer peer-checked:bg-accent dark:peer-checked:bg-accent-dark transition-colors after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-5" />
                    </label>
                    <span className="text-sm text-ink-soft dark:text-ink-dark-soft">
                      {formData.isPublished
                        ? "✅ Publish immediately"
                        : "📝 Save as Draft"}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-4 pt-2">
                  <button
                    type="submit"
                    className="btn-primary"
                    disabled={loading}
                  >
                    {loading
                      ? "Saving..."
                      : formData.isPublished
                        ? "🚀 Publish Blog"
                        : "💾 Save Draft"}
                  </button>
                  <Link to="/admin/dashboard" className="btn-outline">
                    Cancel
                  </Link>
                </div>
              </form>
            </div>
          )}
        </main>
      </div>
    </>
  );
}
