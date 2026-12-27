import { CardSkeletons } from "../../components/ui/LoadingSkeleton";
import { publicFetch } from "../../lib/publicCache";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../../components/layout/Navbar";
import Footer from "../../components/layout/Footer";
import SEOHead from "../../components/seo/SEOHead";
import API_BASE_URL from "../../lib/api";

const sections = [
  {
    type: "books",
    title: "Books",
    description: "Books and reading resources.",
    image: (item) => item.coverImage,
    detail: (item) => `/books/${item.slug}`,
    meta: (item) =>
      `${item.author || "Adil Hassan"}${item.pageCount ? ` · ${item.pageCount} pages` : ""}`,
    icon: "fa-solid fa-book-open",
  },
  {
    type: "courses",
    title: "Courses",
    description: "Courses curated and recommended by Adil Hassan, with original creator credit.",
    image: (item) => item.image,
    detail: (item) => `/courses/${item.slug}`,
    meta: (item) =>
      `${item.level || "All levels"}${item.duration ? ` · ${item.duration}` : ""}`,
    icon: "fa-solid fa-graduation-cap",
  },
];

function priceLabel(item) {
  if (item.isFree) return "Free";
  try {
    return new Intl.NumberFormat(undefined, {
      style: "currency",
      currency: item.currency || "USD",
    }).format(item.price || 0);
  } catch {
    return `${item.currency || "USD"} ${item.price || 0}`;
  }
}

function PublicationSection({ section, items, loading, error }) {
  return (
    <section
      className="container-page py-10 md:py-14"
      aria-labelledby={`${section.type}-heading`}
    >
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <Link to={"/" + section.type} className="text-link">
          Browse all {section.title.toLowerCase()} →
        </Link>
        <div>
          <h2
            id={`${section.type}-heading`}
            className="text-2xl font-bold text-ink dark:text-ink-dark md:text-3xl"
          >
            {section.title}
          </h2>
          <p className="mt-2 text-sm text-ink-muted dark:text-ink-dark-muted">
            {section.description}
          </p>
        </div>
      </div>
      {loading && <CardSkeletons />}
      {error && (
        <p role="alert" className="card p-6 text-sm text-red-600">
          Could not load {section.title.toLowerCase()}: {error}
          <button
            className="btn-outline ml-4"
            onClick={() => window.location.reload()}
          >
            Try again
          </button>
        </p>
      )}
      {!loading && !error && items.length === 0 && (
        <div className="card p-7 text-sm text-ink-muted dark:text-ink-dark-muted">
          No {section.title.toLowerCase()} have been published yet.
        </div>
      )}
      {!loading && !error && items.length > 0 && (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <article
              key={item._id}
              className="card flex flex-col overflow-hidden"
            >
              <Link
                to={section.detail(item)}
                className="block aspect-[16/10] overflow-hidden bg-surface-soft dark:bg-surface-dark-soft"
                aria-label={`View ${item.title}`}
              >
                {section.image(item) ? (
                  <img
                    src={section.image(item)}
                    alt={item.title}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="grid h-full place-items-center text-4xl text-accent">
                    <i className={section.icon} />
                  </div>
                )}
              </Link>
              <div className="flex flex-1 flex-col p-5">
                <div className="mb-3 flex items-center justify-between gap-2 text-xs">
                  <span className="rounded-full bg-accent-soft px-3 py-1 font-semibold text-accent dark:bg-accent-dark-soft dark:text-accent-dark">
                    {item.category || section.title}
                  </span>
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                    {priceLabel(item)}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-ink dark:text-ink-dark">
                  <Link
                    to={section.detail(item)}
                    className="hover:text-accent dark:hover:text-accent-dark"
                  >
                    {item.title}
                  </Link>
                </h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-soft dark:text-ink-dark-soft">
                  {item.description}
                </p>
                <p className="mt-4 text-xs text-ink-muted dark:text-ink-dark-muted">
                  {section.meta(item)}
                </p>
                <Link
                  to={section.detail(item)}
                  className="btn-outline mt-4 !w-full !py-2.5"
                >
                  View details
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default function PublicationsPage() {
  const [catalogs, setCatalogs] = useState({ books: [], courses: [] });
  const [loading, setLoading] = useState(true);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    const controller = new AbortController();
    Promise.all(
      sections.map(async ({ type }) => {
        try {
          const response = await publicFetch(`${API_BASE_URL}/${type}`, {
            signal: controller.signal,
          });
          const data = await response.json().catch(() => []);
          if (!response.ok)
            throw new Error(data.message || `Could not load ${type}.`);
          return { type, items: Array.isArray(data) ? data : [], error: "" };
        } catch (error) {
          if (error.name === "AbortError") throw error;
          return { type, items: [], error: error.message };
        }
      }),
    )
      .then((results) => {
        if (controller.signal.aborted) return;
        setCatalogs(
          Object.fromEntries(results.map(({ type, items }) => [type, items])),
        );
        setErrors(
          Object.fromEntries(
            results
              .filter(({ error }) => error)
              .map(({ type, error }) => [type, error]),
          ),
        );
      })
      .catch(() => {})
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, []);

  return (
    <>
      <SEOHead
        title="Publications | Adil Hassan"
        description="Browse books and courses curated and recommended by Adil Hassan, with original creator credit."
        url="/publications"
      />
      <Navbar />
      <main id="main-content" tabIndex={-1} className="min-h-[60vh]">
        <header className="bg-surface-soft py-14 dark:bg-surface-dark-soft md:py-20">
          <div className="container-page">
            <p className="section-eyebrow">Learn and explore</p>
            <h1 className="text-4xl font-extrabold tracking-tight text-ink dark:text-ink-dark md:text-6xl">
              Publications
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-ink-soft dark:text-ink-dark-soft md:text-lg">
              Books and learning notes for your next step.
            </p>
          </div>
        </header>
        {sections.map((section) => (
          <PublicationSection
            key={section.type}
            section={section}
            items={catalogs[section.type]}
            loading={loading}
            error={errors[section.type]}
          />
        ))}
      </main>
      <Footer />
    </>
  );
}
