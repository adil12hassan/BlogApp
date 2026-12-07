import { Link } from "react-router-dom";
import { ArrowUpRight, Code2, ArrowUp } from "lucide-react";
const groups = [
  [
    "EXPLORE",
    [
      ["About", "/about"],
      ["Work", "/projects"],
      ["Writing", "/blogs"],
      ["Profiles", "/profiles"],
    ],
  ],
  [
    "CREATE & LEARN",
    [
      ["Services", "/services"],
      ["Publications", "/publications"],
      ["Courses", "/courses"],
      ["Books", "/books"],
    ],
  ],
  [
    "YOUR SPACE",
    [
      ["Sign in", "/login"],
      ["Create account", "/signup"],
      ["Dashboard", "/dashboard"],
      ["Contact", "/#contact"],
    ],
  ],
];
export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container-page">
        <div className="footer-top">
          <div>
            <Link to="/" className="wordmark">
              <span className="brand-symbol">
                <Code2 size={21} />
              </span>
              <span>
                Hassan<span className="brand-period">.</span>
              </span>
            </Link>
            <p>
              Thoughtful software.
              <br />
              Shared knowledge. Real impact.
            </p>
            <a className="text-link" href="mailto:syedadilhassan06@gmail.com">
              Get in touch <ArrowUpRight size={16} />
            </a>
          </div>
          {groups.map(([title, links]) => (
            <div key={title}>
              <h2 className="eyebrow">{title}</h2>
              <ul>
                {links.map(([label, to]) => (
                  <li key={to}>
                    <Link to={to}>{label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="footer-bottom">
          <span>
            © {new Date().getFullYear()} Adil Hassan. Crafted with care.
          </span>
          <div>
            <Link to="/privacy">Privacy</Link>
            <Link to="/terms">Terms</Link>
            <Link to="/cookies">Cookies</Link>
            <button
              onClick={() =>
                window.scrollTo({
                  top: 0,
                  behavior: matchMedia("(prefers-reduced-motion: reduce)")
                    .matches
                    ? "instant"
                    : "smooth",
                })
              }
              aria-label="Back to top"
            >
              <ArrowUp size={17} />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
