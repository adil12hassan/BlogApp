import { useState, useEffect, useRef } from "react";
import { Link, NavLink } from "react-router-dom";
import { ArrowUpRight, Menu, X, UserRound, Code2 } from "lucide-react";
import { AnimatePresence, useReducedMotion } from "motion/react";
import * as motion from "motion/react-m";
import ThemeToggle from "../ui/ThemeToggle";
import { useUserAuth } from "../../features/user/useUserAuth";
const links = [
  ["/", "Home"],
  ["/about", "About"],
  ["/projects", "Work"],
  ["/services", "Services"],
  ["/blogs", "Writing"],
  ["/profiles", "Profiles"],
  ["/publications", "Publications"],
];
export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const dialog = useRef(),
    toggle = useRef();
  const reduced = useReducedMotion();
  const { user } = useUserAuth();
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 20);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialog.current?.querySelector("a")?.focus();
    const keydown = (event) => {
      if (event.key === "Escape") setOpen(false);
      if (event.key === "Tab") {
        const nodes = Array.from(dialog.current.querySelectorAll("a, button")),
          first = nodes[0],
          last = nodes.at(-1);
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    const desktop = matchMedia("(min-width: 1200px)"),
      resize = () => {
        if (desktop.matches) setOpen(false);
      };
    desktop.addEventListener("change", resize);
    document.addEventListener("keydown", keydown);
    const button = toggle.current;
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", keydown);
      desktop.removeEventListener("change", resize);
      button?.focus();
    };
  }, [open]);
  const navItems = links.map(([to, label]) => (
    <NavLink
      key={to}
      end={to === "/"}
      to={to}
      onClick={() => setOpen(false)}
      className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}
    >
      {label}
    </NavLink>
  ));
  return (
    <header className={"site-header " + (scrolled ? "is-scrolled" : "")}>
      <a
        href="#main-content"
        className="skip-link"
        onClick={() => document.getElementById("main-content")?.focus()}
      >
        Skip to content
      </a>
      <div className="container-page nav-inner">
        <Link to="/" className="wordmark" aria-label="Hassan home">
          <span className="brand-symbol">
            <Code2 size={21} />
          </span>
          <span>
            Hassan<span className="brand-period">.</span>
          </span>
        </Link>
        <nav className="desktop-nav" aria-label="Main navigation">
          {navItems}
        </nav>
        <div className="nav-tools">
          <ThemeToggle />
          <Link
            className="account-link"
            to={user ? "/dashboard" : "/login"}
            aria-label={user ? "Reader dashboard" : "Sign in"}
          >
            <UserRound size={18} />
          </Link>
          <Link className="nav-cta" to="/#contact">
            Let’s talk <ArrowUpRight size={16} />
          </Link>
          <button
            ref={toggle}
            onClick={() => setOpen(true)}
            className="mobile-toggle"
            aria-label="Open navigation"
            aria-expanded={open}
            aria-controls="mobile-navigation"
          >
            <Menu size={23} />
          </button>
        </div>
      </div>
      <AnimatePresence>
        {open && (
          <motion.div
            className="mobile-overlay"
            initial={reduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
          >
            <motion.div
              id="mobile-navigation"
              ref={dialog}
              role="dialog"
              aria-modal="true"
              aria-label="Site navigation"
              data-lenis-prevent
              className="mobile-drawer"
              initial={reduced ? false : { x: 60 }}
              animate={{ x: 0 }}
              exit={{ x: 60 }}
              transition={{ duration: 0.22 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="drawer-heading">
                <span className="eyebrow">EXPLORE</span>
                <button
                  onClick={() => setOpen(false)}
                  aria-label="Close navigation"
                >
                  <X />
                </button>
              </div>
              <nav aria-label="Mobile navigation">
                {navItems}
                <NavLink
                  to="/profiles"
                  className="nav-link"
                  onClick={() => setOpen(false)}
                >
                  Profiles
                </NavLink>
              </nav>
              <Link
                to={user ? "/dashboard" : "/login"}
                className="btn-outline"
                onClick={() => setOpen(false)}
              >
                {user ? "Your dashboard" : "Reader sign in"}
                <UserRound size={16} />
              </Link>
              <Link
                to="/#contact"
                className="btn-primary"
                onClick={() => setOpen(false)}
              >
                Let’s talk <ArrowUpRight size={16} />
              </Link>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
