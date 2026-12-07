import { Link } from "react-router-dom";
import { useReducedMotion } from "motion/react";
import * as motion from "motion/react-m";
import {
  ArrowUpRight,
  BookOpen,
  Bookmark,
  MessageCircle,
  Code2,
} from "lucide-react";
import ThemeToggle from "../../components/ui/ThemeToggle";
import SEOHead from "../../components/seo/SEOHead";

export default function UserAuthLayout({
  eyebrow,
  title,
  description,
  panelEyebrow = "Your reading space",
  panelTitle = (
    <>
      A little curiosity.
      <br />A world of <span>possibility.</span>
    </>
  ),
  panelDescription = "Save useful articles, follow your curiosity, and join the conversation. Make yourself at home.",
  panelFooter = "Reader account",
  children,
}) {
  const reduced = useReducedMotion();
  return (
    <main className="auth-layout">
      <SEOHead title={title} description={description} />
      <section className="auth-story">
        <Link to="/" className="auth-brand">
          <span>
            <Code2 size={21} />
          </span>
          Hassan<span className="brand-period">.</span>
        </Link>
        <div className="auth-story-copy">
          <p className="eyebrow">
            <span className="tiny-dot" />
            {panelEyebrow}
          </p>
          <h2>{panelTitle}</h2>
          <p>{panelDescription}</p>
        </div>
        <div className="auth-art" aria-hidden="true">
          <div className="auth-orbit" />
          <div className="auth-note note-back">
            <Bookmark size={22} />
            <span>Worth coming back to.</span>
            <div />
            <div />
          </div>
          <div className="auth-note note-front">
            <span className="note-icon">
              <BookOpen size={24} />
            </span>
            <span className="note-label">IDEAS THAT STAY WITH YOU</span>
            <strong>
              One good read.
              <br />A new perspective.
            </strong>
            <div className="note-footer">
              <span>Read. Learn. Build.</span>
              <ArrowUpRight size={19} />
            </div>
          </div>
          <span className="auth-float">
            <MessageCircle size={25} />
          </span>
        </div>
        <footer>
          <span>© {new Date().getFullYear()} Hassan</span>
          <span>{panelFooter}</span>
        </footer>
      </section>
      <section className="auth-form-panel">
        <div className="auth-topline">
          <Link to="/">
            Back to website <ArrowUpRight size={14} />
          </Link>
          <ThemeToggle />
        </div>
        <motion.div
          className="auth-form-card"
          initial={reduced ? false : { opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          <span className="auth-form-icon">
            <Code2 size={24} />
          </span>
          <p className="section-eyebrow">{eyebrow}</p>
          <h1>{title}</h1>
          <p className="auth-description">{description}</p>
          {children}
        </motion.div>
        <p className="auth-bottomline">A space for people who love to build.</p>
      </section>
    </main>
  );
}
