import { Helmet } from 'react-helmet-async';

/**
 * Reusable SEO Header component.
 * Handles primary meta tags, Open Graph (OG), Twitter Cards, and canonical links.
 */
export default function SEOHead({
  title = "Adil Hassan | Full-Stack Web Developer in Pakistan",
  description = "Adil Hassan (adil12hassan) is a full-stack web developer in Faisalabad, Pakistan, building React, Node.js, and MongoDB websites and applications.",
  url = "https://code-with-hassan-phi.vercel.app",
  image = "https://code-with-hassan-phi.vercel.app/profile.png",
  keywords = "Adil Hassan, adil12hassan, Adil Hassan web developer, full-stack web developer Pakistan, MERN stack developer Pakistan, React developer, Node.js developer, Faisalabad web developer",
  structuredData,
  noindex = false,
  ogType = "website"
}) {
  const cleanTitle = title.includes("Adil Hassan") ? title : `${title} | Adil Hassan (adil12hassan)`;
  const canonicalUrl = url.startsWith("http") ? url : `https://code-with-hassan-phi.vercel.app${url}`;

  return (
    <Helmet>
      {/* Basic HTML Meta Tags */}
      <title>{cleanTitle}</title>
      <meta name="description" content={description} />
      <meta name="keywords" content={keywords} />
      <meta name="author" content="Adil Hassan (adil12hassan)" />
      <meta name="theme-color" content="#0b0d10" />

      {/* Indexing Control */}
      {noindex ? (
        <meta name="robots" content="noindex, nofollow" />
      ) : (
        <meta name="robots" content="index, follow" />
      )}

      {/* Canonical Link */}
      <link rel="canonical" href={canonicalUrl} />

      {/* Open Graph / Facebook */}
      <meta property="og:type" content={ogType} />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:title" content={cleanTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={image} />
      <meta property="og:site_name" content="CodeWithHassan" />

      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:url" content={canonicalUrl} />
      <meta name="twitter:title" content={cleanTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={image} />
      {structuredData && <script type="application/ld+json">{JSON.stringify(structuredData)}</script>}
    </Helmet>
  );
}
