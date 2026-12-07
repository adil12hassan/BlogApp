import { Link } from "react-router-dom";
import { ArrowUpRight, BookOpen, PenLine } from "lucide-react";

export default function WorkspaceBanner({ studio = false }) {
  return (
    <section className={`workspace-banner ${studio ? "studio-banner" : ""}`}>
      <div>
        <p className="eyebrow">
          {studio
            ? "FROM IDEA TO PUBLISHED"
            : "A LITTLE MORE CURIOUS, EVERY DAY"}
        </p>
        <h2>
          {studio
            ? "Your next idea starts here."
            : "Keep your next discovery close."}
        </h2>
        <p>
          {studio
            ? "Bring a draft to life, share what you know, and make something worth reading."
            : "Revisit a favorite, pick up where you left off, or find a fresh perspective."}
        </p>
        <Link to={studio ? "/admin/blog/new" : "/blogs"}>
          {studio ? "Start writing" : "Discover articles"}
          <ArrowUpRight size={17} />
        </Link>
      </div>
      <div className="workspace-art" aria-hidden="true">
        <span />
        <span />
        <div>{studio ? <PenLine size={35} /> : <BookOpen size={35} />}</div>
      </div>
    </section>
  );
}
