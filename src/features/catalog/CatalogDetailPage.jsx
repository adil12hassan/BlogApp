import { safeUrl } from "../../lib/safeContent";
import LoadingSkeleton from "../../components/ui/LoadingSkeleton";
import { publicFetch } from "../../lib/publicCache";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Navbar from "../../components/layout/Navbar";
import Footer from "../../components/layout/Footer";
import SEOHead from "../../components/seo/SEOHead";
import API_BASE_URL from "../../lib/api";

const copy = {
  courses: {
    singular: "course",
    image: (item) => item.image,
    attribution: (item) => `Instructor: ${item.instructor || "Adil Hassan"}`,
  },
  books: {
    singular: "book",
    image: (item) => item.coverImage,
    attribution: (item) => `Author: ${item.author || "Adil Hassan"}`,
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

export default function CatalogDetailPage({ type }) {
  const config = copy[type];
  const { slug } = useParams();
  const [result, setResult] = useState(null);
  const currentKey = `${type}/${slug}`;
  const isCurrentResult = result?.key === currentKey;
  const item = isCurrentResult ? result.item : null;
  const loading = !isCurrentResult;
  const error = isCurrentResult ? result.error : "";

  useEffect(() => {
    const controller = new AbortController();
    publicFetch(`${API_BASE_URL}/${type}/${encodeURIComponent(slug)}`, {
      signal: controller.signal,
    })
      .then(async (response) => {
        const data = await response.json().catch(() => ({}));
        if (!response.ok)
          throw new Error(data.message || `Could not load ${config.singular}.`);
        setResult({ key: currentKey, item: data, error: "" });
      })
      .catch((fetchError) => {
        if (fetchError.name !== "AbortError")
          setResult({ key: currentKey, item: null, error: fetchError.message });
      });
    return () => controller.abort();
  }, [type, slug, config.singular, currentKey]);

  const image = item && config.image(item);
  return (
    <>
      <SEOHead
        title={
          item
            ? `${item.title} | Adil Hassan`
            : `${config.singular} | Adil Hassan`
        }
        description={item?.description || `Explore ${config.singular} details.`}
        url={`/${type}/${slug}`}
        image={image || undefined}
        imageAlt={image ? item.title : undefined}
      />
      <Navbar />
      <main
        id="main-content"
        tabIndex={-1}
        className="container-page min-h-[60vh] py-10 md:py-16"
      >
        <Link
          to={`/${type}`}
          className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-accent dark:text-accent-dark"
        >
          <i className="fa-solid fa-arrow-left" /> All {type}
        </Link>
        {loading && <LoadingSkeleton />}
        {error && !loading && (
          <div className="card p-8">
            <h1 className="text-2xl font-bold">
              Could not load this {config.singular}
            </h1>
            <p className="mt-2 text-sm text-ink-muted dark:text-ink-dark-muted">
              {error}
            </p>
          </div>
        )}
        {item && (
          <article className="mx-auto max-w-4xl">
            {image && (
              <img
                src={image}
                alt={item.title}
                className="mb-8 max-h-[480px] w-full rounded-3xl object-cover"
              />
            )}
            <div className="flex flex-wrap items-center gap-3 text-sm">
              <span className="rounded-full bg-accent-soft px-3 py-1 font-semibold text-accent dark:bg-accent-dark-soft dark:text-accent-dark">
                {item.category || config.singular}
              </span>
              <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                {priceLabel(item)}
              </span>
            </div>
            <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-ink dark:text-ink-dark md:text-5xl">
              {item.title}
            </h1>
            <p className="mt-4 text-lg leading-relaxed text-ink-soft dark:text-ink-dark-soft">
              {item.description}
            </p>
            <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm text-ink-muted dark:text-ink-dark-muted">
              <span>{config.attribution(item)}</span>
              {type === "courses" && (
                <>
                  <span>{item.level || "All levels"}</span>
                  {item.duration && <span>{item.duration}</span>}
                </>
              )}
              {type === "books" && (
                <>
                  {item.publisher && <span>{item.publisher}</span>}
                  {item.pageCount && <span>{item.pageCount} pages</span>}
                  {item.language && <span>{item.language}</span>}
                </>
              )}
            </div>
            {item.content && (
              <div className="mt-10 whitespace-pre-wrap border-t border-border pt-8 text-base leading-8 text-ink-soft dark:border-border-dark dark:text-ink-dark-soft">
                {item.content}
              </div>
            )}
            <div className="mt-9 flex flex-wrap gap-3">
              {type === "courses" && safeUrl(item.enrollmentUrl) && (
                <a
                  href={safeUrl(item.enrollmentUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary"
                >
                  {item.isFree ? "Start course" : "Enroll / purchase"}
                  <i className="fa-solid fa-arrow-up-right-from-square text-xs" />
                </a>
              )}
              {type === "books" && safeUrl(item.previewUrl) && (
                <a
                  href={safeUrl(item.previewUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-outline"
                >
                  Read preview
                  <i className="fa-solid fa-arrow-up-right-from-square text-xs" />
                </a>
              )}
              {type === "books" && safeUrl(item.purchaseUrl) && (
                <a
                  href={safeUrl(item.purchaseUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary"
                >
                  {item.isFree ? "Get the book" : "Purchase book"}
                  <i className="fa-solid fa-arrow-up-right-from-square text-xs" />
                </a>
              )}
            </div>
            {item.tags?.length > 0 && (
              <ul className="mt-8 flex flex-wrap gap-2">
                {item.tags.map((tag) => (
                  <li
                    key={tag}
                    className="rounded-full border border-border px-3 py-1 text-xs text-ink-muted dark:border-border-dark dark:text-ink-dark-muted"
                  >
                    {tag}
                  </li>
                ))}
              </ul>
            )}
          </article>
        )}
      </main>
      <Footer />
    </>
  );
}
