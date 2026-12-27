import { CardSkeletons } from "../../components/ui/LoadingSkeleton";
import { publicFetch } from "../../lib/publicCache";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../../components/layout/Navbar";
import Footer from "../../components/layout/Footer";
import SEOHead from "../../components/seo/SEOHead";
import API_BASE_URL from "../../lib/api";

const copy = {
  courses: {
    singular: "course",
    title: "Courses",
    description:
      "Explore practical courses curated and recommended by Adil Hassan on web development, programming, and building modern applications. Each course keeps its original creator credit.",
    empty: "New courses will appear here when they are published.",
    image: (item) => item.image,
  },
  books: {
    singular: "book",
    title: "Books",
    description:
      "Browse books and learning resources curated by Adil Hassan, including free and paid titles. Each book keeps its original author credit.",
    empty: "New books will appear here when they are published.",
    image: (item) => item.coverImage,
  },
};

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

export default function CatalogPage({ type }) {
  const config = copy[type];
  const [items, setItems] = useState([]);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    publicFetch(`${API_BASE_URL}/${type}`, { signal: controller.signal })
      .then(async (response) => {
        const data = await response.json().catch(() => []);
        if (!response.ok)
          throw new Error(data.message || `Could not load ${type}.`);
        setItems(Array.isArray(data) ? data : []);
      })
      .catch((fetchError) => {
        if (fetchError.name !== "AbortError") setError(fetchError.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [type]);

  const filtered = items.filter(
    (item) =>
      (category === "All" || item.category === category) &&
      [item.title, item.description, ...(item.tags || [])].some((value) =>
        String(value || "")
          .toLowerCase()
          .includes(query.trim().toLowerCase()),
      ),
  );
  return (
    <>
      <SEOHead
        title={`${config.title} | Adil Hassan`}
        description={config.description}
        url={`/${type}`}
      />
      <Navbar />
      <main id="main-content" tabIndex={-1} className="min-h-[60vh]">
        <header className="bg-surface-soft py-16 dark:bg-surface-dark-soft md:py-24">
          <div className="container-page">
            <p className="section-eyebrow">Learn and explore</p>
            <h1 className="text-4xl font-extrabold tracking-tight text-ink dark:text-ink-dark md:text-6xl">
              {config.title}
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-ink-soft dark:text-ink-dark-soft md:text-lg">
              {config.description}
            </p>
          </div>
        </header>
        <section className="container-page py-12 md:py-16">
          <div className="catalog-toolbar">
            <label>
              Search {config.title.toLowerCase()}
              <input
                type="search"
                className="field-input"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Find your next read or lesson"
              />
            </label>
            <label>
              Category
              <select
                className="field-input"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {[
                  "All",
                  ...new Set(
                    items.map((item) => item.category).filter(Boolean),
                  ),
                ].map((value) => (
                  <option key={value}>{value}</option>
                ))}
              </select>
            </label>
          </div>
          {loading && <CardSkeletons />}
          {error && (
            <p role="alert" className="card p-6 text-sm text-red-600">
              {error}
              <button
                className="btn-outline ml-4"
                onClick={() => window.location.reload()}
              >
                Try again
              </button>
            </p>
          )}
          {!loading && !error && filtered.length === 0 && (
            <div className="card p-10 text-center">
              <h2 className="text-xl font-bold">No {type} yet</h2>
              <p className="mt-2 text-sm text-ink-muted dark:text-ink-dark-muted">
                {query || category !== "All"
                  ? "No matches. Try a different search or category."
                  : config.empty}
              </p>
            </div>
          )}
          {!loading && !error && items.length > 0 && (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((item) => (
                <article
                  key={item._id}
                  className="card flex flex-col overflow-hidden"
                >
                  <Link
                    to={`/${type}/${item.slug}`}
                    className="block aspect-[16/10] overflow-hidden bg-surface-soft dark:bg-surface-dark-soft"
                    aria-label={`View ${item.title}`}
                  >
                    {config.image(item) ? (
                      <img
                        src={config.image(item)}
                        alt={item.title}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="grid h-full place-items-center text-4xl text-accent">
                        <i
                          className={
                            type === "courses"
                              ? "fa-solid fa-graduation-cap"
                              : "fa-solid fa-book"
                          }
                        />
                      </div>
                    )}
                  </Link>
                  <div className="flex flex-1 flex-col p-6">
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="rounded-full bg-accent-soft px-3 py-1 font-semibold text-accent dark:bg-accent-dark-soft dark:text-accent-dark">
                        {item.category || config.singular}
                      </span>
                      <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                        {priceLabel(item)}
                      </span>
                    </div>
                    <h2 className="text-xl font-bold text-ink dark:text-ink-dark">
                      <Link
                        to={`/${type}/${item.slug}`}
                        className="hover:text-accent dark:hover:text-accent-dark"
                      >
                        {item.title}
                      </Link>
                    </h2>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-soft dark:text-ink-dark-soft">
                      {item.description}
                    </p>
                    <p className="mt-4 text-xs text-ink-muted dark:text-ink-dark-muted">
                      {type === "courses"
                        ? `${item.level || "All levels"}${item.duration ? ` · ${item.duration}` : ""}`
                        : `${item.author || "Adil Hassan"}${item.pageCount ? ` · ${item.pageCount} pages` : ""}`}
                    </p>
                    <Link
                      to={`/${type}/${item.slug}`}
                      className="btn-outline mt-5 !w-full !py-2.5"
                    >
                      View {config.singular}
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
      <Footer />
    </>
  );
}
