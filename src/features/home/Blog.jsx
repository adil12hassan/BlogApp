import { Link } from "react-router-dom";
import { ArrowUpRight, FileCode2 } from "lucide-react";
import usePublicCollection from "../../hooks/usePublicCollection";
import CollectionState from "../../components/ui/CollectionState";
import { getBlogDate } from "../blog/blogUtils";
import { safeUrl } from "../../lib/safeContent";
export default function Blog() {
  const { items, ...state } = usePublicCollection("blogs");
  const recent = [...items]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 3);
  return (
    <section id="blog" className="section writing-section">
      <div className="container-page">
        <div className="section-heading">
          <div>
            <p className="eyebrow">04 / NOTES FROM THE WORKBENCH</p>
            <h2>
              Build. Learn. <span className="subtle">Share.</span>
            </h2>
          </div>
          <Link to="/blogs" className="text-link">
            All writing <ArrowUpRight size={17} />
          </Link>
        </div>
        <CollectionState {...state} empty={!recent.length} noun="articles" />
        <div className="writing-grid">
          {recent.map((blog) => (
            <Link
              to={"/blog/" + (blog.slug || blog._id)}
              key={blog._id}
              className="writing-card"
            >
              <div className="writing-image">
                {safeUrl(blog.thumbnail) ? (
                  <img
                    src={safeUrl(blog.thumbnail)}
                    alt=""
                    loading="lazy"
                    width="480"
                    height="300"
                  />
                ) : (
                  <FileCode2 size={48} strokeWidth={1} />
                )}
              </div>
              <div className="writing-meta">
                <span>{blog.tags?.[0] || "ARTICLE"}</span>
                <time dateTime={blog.createdAt}>
                  {getBlogDate(blog.createdAt)}
                </time>
              </div>
              <h3>{blog.title}</h3>
              <p>{blog.description}</p>
              <span className="text-link">
                Read article <ArrowUpRight size={16} />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
