import { publicFetch } from '../../lib/publicCache';
import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import Navbar from '../../components/layout/Navbar';
import Footer from '../../components/layout/Footer';
import SEOHead from '../../components/seo/SEOHead';
import API_BASE_URL from '../../lib/api';
import BlogInteractions from './BlogInteractions';

// ── Skeleton ────────────────────────────────────────────────────────────────
function Pulse({ className = '' }) {
    return <div className={`animate-pulse rounded-lg bg-surface-soft dark:bg-surface-dark-soft ${className}`} />;
}

function BlogDetailSkeleton() {
    return (
        <>
            <Navbar />
            <main id="main-content" tabIndex={-1} className="section !pb-16">
                <div className="container-page max-w-3xl">
                    {/* Date + tags row */}
                    <div className="flex gap-3 mb-4">
                        <Pulse className="h-4 w-24" />
                        <Pulse className="h-4 w-16 rounded-full" />
                        <Pulse className="h-4 w-16 rounded-full" />
                    </div>
                    {/* Title */}
                    <Pulse className="h-10 w-full mb-3" />
                    <Pulse className="h-10 w-4/5 mb-5" />
                    {/* Description */}
                    <Pulse className="h-5 w-full mb-2" />
                    <Pulse className="h-5 w-3/4 mb-8" />
                    {/* Cover image */}
                    <Pulse className="w-full aspect-[16/7] rounded-2xl mb-10" />
                    {/* Body paragraphs */}
                    {[1, 0.9, 1, 0.85, 1, 0.75].map((w, i) => (
                        <Pulse key={i} className={`h-4 mb-3`} style={{ width: `${w * 100}%` }} />
                    ))}
                    <div className="mt-6 mb-3"><Pulse className="h-7 w-56" /></div>
                    {[1, 0.95, 0.8, 1, 0.7].map((w, i) => (
                        <Pulse key={i} className={`h-4 mb-3`} style={{ width: `${w * 100}%` }} />
                    ))}
                </div>
            </main>
            <Footer />
        </>
    );
}

// ── Share bar ────────────────────────────────────────────────────────────────
function BlogShareBar({ title }) {
    const url = window.location.href;
    const encoded = encodeURIComponent(url);
    const encodedTitle = encodeURIComponent(title);
    const [copied, setCopied] = useState(false);

    async function copyLink() {
        try {
            await navigator.clipboard.writeText(url);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch { /* ignore */ }
    }

    return (
        <div className="flex flex-wrap items-center gap-3 mt-10 mb-4 pt-8 border-t border-border dark:border-border-dark">
            <span className="text-sm font-semibold text-ink-soft dark:text-ink-dark-soft mr-1">Share:</span>
            <a
                href={`https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encoded}`}
                target="_blank" rel="noopener noreferrer"
                className="btn-ghost-icon" title="Share on X / Twitter"
            >
                <i className="fa-brands fa-x-twitter" />
            </a>
            <a
                href={`https://www.linkedin.com/shareArticle?mini=true&url=${encoded}&title=${encodedTitle}`}
                target="_blank" rel="noopener noreferrer"
                className="btn-ghost-icon" title="Share on LinkedIn"
            >
                <i className="fa-brands fa-linkedin-in" />
            </a>
            <a
                href={`https://www.facebook.com/sharer/sharer.php?u=${encoded}`}
                target="_blank" rel="noopener noreferrer"
                className="btn-ghost-icon" title="Share on Facebook"
            >
                <i className="fa-brands fa-facebook-f" />
            </a>
            <button
                type="button"
                onClick={copyLink}
                className={`btn-ghost-icon ${copied ? 'text-emerald-500' : ''}`}
                title="Copy link"
            >
                <i className={`fa-solid ${copied ? 'fa-check' : 'fa-link'}`} />
            </button>
            {copied && <span className="text-xs text-emerald-500 font-medium">Link copied!</span>}
        </div>
    );
}

// ── Main component ───────────────────────────────────────────────────────────
export default function BlogDetail() {
    const { slug } = useParams();
    const [blog, setBlog] = useState(null);
    const [recentBlogs, setRecentBlogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        let cancelled = false;

        async function fetchAll() {
            setLoading(true);
            setError('');
            try {
                // Fetch blog + recent posts in parallel — twice as fast
                const [blogRes, recentRes] = await Promise.all([
                    publicFetch(`${API_BASE_URL}/blogs/${slug}`),
                    publicFetch(`${API_BASE_URL}/blogs`).catch(() => null),
                ]);
                const [blogData, recentData] = await Promise.all([
                    blogRes.json(),
                    recentRes?.ok ? recentRes.json().catch(() => []) : [],
                ]);

                if (cancelled) return;

                if (blogRes.ok) {
                    setBlog(blogData);
                    if (recentRes?.ok && Array.isArray(recentData)) {
                        const others = recentData.filter((b) => b._id !== blogData._id).slice(0, 3);
                        setRecentBlogs(others);
                    }
                } else {
                    setError(blogData.message || 'Blog not found');
                }
            } catch {
                if (!cancelled) setError('Could not connect to the server');
            } finally {
                if (!cancelled) setLoading(false);
            }
        }

        fetchAll();
        window.scrollTo(0, 0);
        return () => { cancelled = true; };
    }, [slug]);

    if (loading) return <BlogDetailSkeleton />;

    if (error) return (
        <>
            <Navbar />
            <div className="section flex flex-col items-center justify-center gap-4 text-center min-h-[50vh]">
                <h2 className="text-2xl font-bold text-ink dark:text-ink-dark">Oops!</h2>
                <p className="text-ink-soft dark:text-ink-dark-soft">{error}</p>
                <Link to="/" className="btn-primary">Go Back Home</Link>
            </div>
            <Footer />
        </>
    );

    const blogSchema = blog ? {
        "@context": "https://schema.org",
        "@type": "BlogPosting",
        "headline": blog.title,
        "description": blog.description,
        "image": blog.coverImage || blog.thumbnail || "https://code-with-hassan-phi.vercel.app/profile.png",
        "datePublished": blog.createdAt,
        "dateModified": blog.updatedAt || blog.createdAt,
        "author": {
            "@type": "Person",
            "name": "Adil Hassan",
            "url": "https://code-with-hassan-phi.vercel.app"
        },
        "publisher": {
            "@type": "Organization",
            "name": "CodeWithHassan",
            "logo": {
                "@type": "ImageObject",
                "url": "https://code-with-hassan-phi.vercel.app/favicon.svg"
            }
        },
        "mainEntityOfPage": {
            "@type": "WebPage",
            "@id": `https://code-with-hassan-phi.vercel.app/blog/${blog.slug}`
        }
    } : null;

    return (
        <>
            {blog && (
                <>
                    <SEOHead
                        title={blog.title}
                        description={blog.description}
                        url={`/blog/${blog.slug}`}
                        image={blog.coverImage || blog.thumbnail || "https://code-with-hassan-phi.vercel.app/profile.png"}
                        keywords={["Adil Hassan", "adil12hassan", ...(blog.tags || [])].join(', ')}
                        ogType="article"
                    />
                    <Helmet>
                        <script type="application/ld+json">
                            {JSON.stringify(blogSchema)}
                        </script>
                    </Helmet>
                </>
            )}
            <Navbar />
            <main id="main-content" tabIndex={-1} className="section !pb-16">
                <div className="container-page max-w-3xl">
                    <header className="mb-8">
                        <div className="flex flex-wrap items-center gap-2 mb-4 text-xs">
                            <span className="text-ink-muted dark:text-ink-dark-muted">
                                {new Date(blog.createdAt).toLocaleDateString('en-US', {
                                    month: 'long', day: 'numeric', year: 'numeric'
                                })}
                            </span>
                            {blog.tags && blog.tags.map((tag, index) => (
                                <span key={index} className="px-2 py-0.5 rounded-full bg-accent-soft dark:bg-accent-dark-soft text-accent dark:text-accent-dark font-medium">
                                    {tag}
                                </span>
                            ))}
                        </div>
                        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-ink dark:text-ink-dark mb-4">{blog.title}</h1>
                        <p className="text-lg text-ink-soft dark:text-ink-dark-soft leading-relaxed">{blog.description}</p>
                    </header>

                    {(blog.coverImage || blog.thumbnail) && (
                        <div className="rounded-2xl overflow-hidden mb-10 shadow-card dark:shadow-card-dark">
                            <img src={blog.coverImage || blog.thumbnail} alt={blog.title} loading="lazy" className="w-full h-auto" />
                        </div>
                    )}

                    <article className="rich-text max-w-none">
                        {blog.content && blog.content.trim().startsWith('<') ? (
                            <div dangerouslySetInnerHTML={{ __html: blog.content }} />
                        ) : (
                            <div className="whitespace-pre-wrap leading-relaxed text-ink dark:text-ink-dark-soft">
                                {blog.content}
                            </div>
                        )}
                    </article>

                    <BlogShareBar title={blog.title} />

                    <BlogInteractions blog={blog} />

                    {recentBlogs.length > 0 && (
                        <section className="mt-16 pt-10 border-t border-border dark:border-border-dark">
                            <h3 className="text-xl font-bold text-ink dark:text-ink-dark mb-6">More Stories</h3>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                                {recentBlogs.map((recent) => (
                                    <Link to={`/blog/${recent.slug || recent._id}`} key={recent._id} className="card overflow-hidden group hover:-translate-y-1 transition-transform duration-300">
                                        {recent.thumbnail && (
                                            <div className="aspect-[16/10] overflow-hidden">
                                                <img src={recent.thumbnail} alt={recent.title} loading="lazy" className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500" />
                                            </div>
                                        )}
                                        <div className="p-4">
                                            <h4 className="text-sm font-bold text-ink dark:text-ink-dark line-clamp-2 mb-1">{recent.title}</h4>
                                            <span className="text-xs text-ink-muted dark:text-ink-dark-muted">{new Date(recent.createdAt).toLocaleDateString()}</span>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        </section>
                    )}

                    <div className="mt-12">
                        <Link to="/" className="inline-flex items-center gap-2 text-sm font-semibold text-ink dark:text-ink-dark hover:text-accent dark:hover:text-accent-dark transition-colors">
                            <i className="fa-solid fa-arrow-left"></i> Back to Home
                        </Link>
                    </div>
                </div>
            </main>
            <Footer />
        </>
    );
}
