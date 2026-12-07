import { ArrowUpRight } from "lucide-react";
import usePublicCollection from "../../hooks/usePublicCollection";
import CollectionState from "../../components/ui/CollectionState";
import { safeUrl } from "../../lib/safeContent";
export default function Profiles({ preview = false }) {
  const { items, ...state } = usePublicCollection("profiles");
  return (
    <section id="profiles" className="section profiles-section">
      <div className="container-page">
        <div className="section-heading">
          <div>
            <p className="eyebrow">06 / ELSEWHERE ON THE INTERNET</p>
            <h2>
              Let’s stay connected<span className="accent-dot">.</span>
            </h2>
          </div>
        </div>
        <CollectionState {...state} empty={!items.length} noun="profiles" />
        <div className="profile-grid">
          {(preview ? items.slice(0, 3) : items).map((item) => (
            <article className="profile-card" key={item._id}>
              <i
                className={item.icon || "fa-solid fa-link"}
                aria-hidden="true"
              />
              <h3>{item.title}</h3>
              <p>{item.description}</p>
              {safeUrl(item.url) && (
                <a
                  href={safeUrl(item.url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-link"
                >
                  Visit profile <ArrowUpRight size={16} />
                </a>
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
