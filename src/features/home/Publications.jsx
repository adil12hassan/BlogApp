import { Link } from "react-router-dom";
import { ArrowUpRight, BookOpen, GraduationCap } from "lucide-react";
import usePublicCollection from "../../hooks/usePublicCollection";
import CollectionState from "../../components/ui/CollectionState";
function PublicationPreview({ type, title, icon }) {
  const { items, ...state } = usePublicCollection(type);
  return (
    <div className="publication-preview">
      <div className="publication-title">
        {icon}
        <h3>{title}</h3>
        <Link to={"/" + type} aria-label={"View all " + type}>
          <ArrowUpRight />
        </Link>
      </div>
      <CollectionState {...state} empty={!items.length} noun={type} />
      {items.slice(0, 2).map((item) => (
        <Link
          className="publication-row"
          key={item._id}
          to={"/" + type + "/" + item.slug}
        >
          <div>
            <span className="eyebrow">{item.category || type}</span>
            <h4>{item.title}</h4>
            <p>{item.description}</p>
          </div>
          <ArrowUpRight size={20} />
        </Link>
      ))}
    </div>
  );
}
export default function Publications() {
  return (
    <section className="section" id="publications">
      <div className="container-page">
        <div className="section-heading">
          <div>
            <p className="eyebrow">05 / KEEP YOUR CURIOSITY</p>
            <h2>
              Knowledge, <span className="subtle">passed forward.</span>
            </h2>
          </div>
          <Link to="/publications" className="text-link">
            The library <ArrowUpRight size={17} />
          </Link>
        </div>
        <div className="publication-grid">
          <PublicationPreview
            type="books"
            title="Books & resources"
            icon={<BookOpen />}
          />
          <PublicationPreview
            type="courses"
            title="Courses & learning"
            icon={<GraduationCap />}
          />
        </div>
      </div>
    </section>
  );
}
