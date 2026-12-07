import { Helmet } from "react-helmet-async";
import { useLocation } from "react-router-dom";

const SITE_URL = "https://code-with-hassan-phi.vercel.app";
const DEFAULT_IMAGE = `${SITE_URL}/adil.jpg`;

/**
 * Reusable SEO Header component.
 * Handles primary meta tags, Open Graph (OG), Twitter Cards, and canonical links.
 */
export default function SEOHead({
  title = "Adil Hassan | Full-Stack Developer & Portfolio",
  description = "Adil Hassan (adil12hassan) is a full-stack web developer in Faisalabad, Pakistan, building React, Node.js, and MongoDB websites and applications.",
  url,
  image = DEFAULT_IMAGE,
  imageAlt = "Adil Hassan — full-stack web developer",
  keywords = "Adil Hassan, adil12hassan, Adil Hassan web developer, full-stack web developer Pakistan, MERN stack developer Pakistan, React developer, Node.js developer, Faisalabad web developer",
  structuredData,
  noindex = false,
  ogType = "website",
  publishedTime,
  modifiedTime,
  tags = [],
}) {
  const { pathname } = useLocation();
  const cleanTitle = title.includes("Adil Hassan")
    ? title
    : `${title} | Adil Hassan (adil12hassan)`;
  const canonicalUrl = new URL(url || pathname, SITE_URL).href;
  const imageUrl = new URL(image || DEFAULT_IMAGE, SITE_URL).href;
  const defaultImage = imageUrl === DEFAULT_IMAGE;
  const privatePage = /^\/(admin|dashboard)(\/|$)/.test(pathname);

  return (
    <Helmet>
      {/* Basic HTML Meta Tags */}
      <title>{cleanTitle}</title>
      <meta name="description" content={description} />
      <meta name="keywords" content={keywords} />
      <meta name="author" content="Adil Hassan (adil12hassan)" />
      <meta name="application-name" content="Hassan" />
      <meta name="apple-mobile-web-app-title" content="Hassan" />
      <meta name="theme-color" content="#07182d" />
      <meta name="color-scheme" content="dark light" />

      {/* Indexing Control */}
      {noindex || privatePage ? (
        <meta name="robots" content="noindex, nofollow" />
      ) : (
        <meta
          name="robots"
          content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"
        />
      )}

      {/* Canonical Link */}
      <link rel="canonical" href={canonicalUrl} />

      {/* Open Graph / Facebook */}
      <meta property="og:type" content={ogType} />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:title" content={cleanTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={imageUrl} />
      {imageUrl.startsWith("https:") && (
        <meta property="og:image:secure_url" content={imageUrl} />
      )}
      <meta property="og:image:alt" content={imageAlt} />
      {defaultImage && <meta property="og:image:type" content="image/jpeg" />}
      {defaultImage && <meta property="og:image:width" content="1600" />}
      {defaultImage && <meta property="og:image:height" content="2184" />}
      <meta property="og:locale" content="en_US" />
      {ogType === "article" && publishedTime && (
        <meta property="article:published_time" content={publishedTime} />
      )}
      {ogType === "article" && modifiedTime && (
        <meta property="article:modified_time" content={modifiedTime} />
      )}
      {ogType === "article" && (
        <meta property="article:author" content={`${SITE_URL}/about`} />
      )}
      {ogType === "article" &&
        tags.map((tag) => (
          <meta key={tag} property="article:tag" content={tag} />
        ))}
      <meta property="og:site_name" content="Hassan" />

      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:url" content={canonicalUrl} />
      <meta name="twitter:title" content={cleanTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={imageUrl} />
      <meta name="twitter:image:alt" content={imageAlt} />
      <meta name="twitter:creator" content="@adil12hassan" />
      {structuredData && (
        <script type="application/ld+json">
          {JSON.stringify(structuredData)}
        </script>
      )}
    </Helmet>
  );
}
