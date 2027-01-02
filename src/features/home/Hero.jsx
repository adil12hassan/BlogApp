import { useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import HeroVisual from "../../components/three/HeroVisual";
export default function Hero() {
  const root = useRef();
  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from("[data-hero-reveal]", {
          y: 28,
          opacity: 0,
          duration: 0.85,
          stagger: 0.12,
          ease: "power3.out",
          clearProps: "all",
        });
      });
      return () => media.revert();
    },
    { scope: root },
  );
  return (
    <section id="home" className="hero-section" ref={root}>
      <div className="container-page hero-grid">
        <div className="hero-copy">
          <p className="eyebrow" data-hero-reveal>
            <span className="tiny-dot" /> ADIL HASSAN{" "}
            <span className="eyebrow-divider">/</span> FULL-STACK DEVELOPER
          </p>
          <h1 data-hero-reveal>
            I engineer
            <br />
            digital experiences
            <br />
            that{" "}
            <span className="hero-accent">
              solve real
              <br className="desktop-break" /> problems.
            </span>
          </h1>
          <p className="hero-description" data-hero-reveal>
            Thoughtful interfaces. Dependable systems.
            <br />I turn complex ideas into software that feels simple.
          </p>
          <div className="hero-actions" data-hero-reveal>
            <Link to="/projects" className="btn-primary">
              Explore my work <ArrowUpRight size={17} />
            </Link>
            <Link to="/#contact" className="hero-contact">
              Let’s build something <ArrowUpRight size={16} />
            </Link>
          </div>
          <div className="hero-identity" data-hero-reveal>
            <span>BASED IN FAISALABAD, PAKISTAN</span>
            <a
              href="https://github.com/syedadilhassan/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Adil on GitHub"
            >
              <i className="fa-brands fa-github" aria-hidden="true" />
            </a>
            <a
              href="https://www.linkedin.com/in/syedadilhassan/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Adil on LinkedIn"
            >
              <i className="fa-brands fa-linkedin-in" aria-hidden="true" />
            </a>
          </div>
        </div>
        <HeroVisual />
      </div>
      <div className="container-page hero-bottom">
        <a href="#projects">
          <ArrowDown size={15} /> SCROLL TO EXPLORE
        </a>
        <span>CODE WITH PURPOSE. BUILD WITH CARE.</span>
      </div>
      <div className="stack-strip">
        <div className="container-page">
          <span className="stack-label">MY CORE STACK</span>
          <span>
            <i className="fa-brands fa-react" aria-hidden="true" /> React
          </span>
          <span>
            <i className="fa-brands fa-node-js" aria-hidden="true" /> Node.js
          </span>
          <span>
            Express<span className="subtle">.js</span>
          </span>
          <span>
            <i className="fa-solid fa-leaf" aria-hidden="true" /> MongoDB
          </span>
          <span className="stack-note">IDEA → INTERFACE → IMPACT</span>
        </div>
      </div>
    </section>
  );
}
