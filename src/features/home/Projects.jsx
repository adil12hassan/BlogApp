import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Code2 } from "lucide-react";
import usePublicCollection from "../../hooks/usePublicCollection";
import CollectionState from "../../components/ui/CollectionState";
import { safeUrl } from "../../lib/safeContent";
export default function Projects({ preview = false }) {
  const { items, ...state } = usePublicCollection("projects");
  const [category, setCategory] = useState("All");
  const categories = [
    "All",
    ...new Set(items.map((item) => item.category).filter(Boolean)),
  ];
  const filtered = items.filter(
    (item) => category === "All" || item.category === category,
  );
  const visible = preview ? filtered.slice(0, 3) : filtered;
  return (
    <section id="projects" className="section projects-section">
      <div className="container-page">
        <div className="section-heading">
          <div>
            <p className="eyebrow">01 / SELECTED WORK</p>
            <h2>
              Ideas, engineered<span className="accent-dot">.</span>
            </h2>
          </div>
          <div>
            <p className="section-description">
              A look at the things I build.
              <br />
              Purposeful, practical, and made to last.
            </p>
            {preview && (
              <Link to="/projects" className="text-link">
                View all projects <ArrowUpRight size={17} />
              </Link>
            )}
          </div>
        </div>
        {!preview && categories.length > 1 && (
          <div className="filter-tabs" aria-label="Project categories">
            {categories.map((value) => (
              <button
                key={value}
                aria-pressed={value === category}
                onClick={() => setCategory(value)}
              >
                {value}
              </button>
            ))}
          </div>
        )}
        <CollectionState {...state} empty={!visible.length} noun="projects" />
        <div className="project-grid">
          {visible.map((project, index) => (
            <article className="project-card" key={project._id}>
              <div className={"project-image project-tone-" + (index % 3)}>
                {safeUrl(project.image) ? (
                  <img
                    src={safeUrl(project.image)}
                    alt={project.title}
                    loading="lazy"
                    width="640"
                    height="420"
                  />
                ) : (
                  <Code2 size={68} strokeWidth={1} />
                )}
                <span className="project-index">0{index + 1}</span>
              </div>
              <div className="project-meta">
                <span>{project.category || "PROJECT"}</span>
                <div>
                  {safeUrl(project.repositoryUrl) && (
                    <a
                      href={safeUrl(project.repositoryUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={project.title + " repository"}
                    >
                      <i className="fa-brands fa-github" aria-hidden="true" />
                    </a>
                  )}
                  {safeUrl(project.demoUrl) && (
                    <a
                      href={safeUrl(project.demoUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={
                        project.title +
                        (safeUrl(project.demoUrl)?.includes("://github.com/")
                          ? " GitHub repository"
                          : " live demo")
                      }
                    >
                      {safeUrl(project.demoUrl)?.includes("://github.com/") ? (
                        <i className="fa-brands fa-github" aria-hidden="true" />
                      ) : (
                        <ArrowUpRight size={21} />
                      )}
                    </a>
                  )}
                </div>
              </div>
              <h3>{project.title}</h3>
              <p>{project.description}</p>
              <div className="tech-tags">
                {project.technologies?.map((tech) => (
                  <span key={tech}>{tech}</span>
                ))}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
