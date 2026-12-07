import { Link } from "react-router-dom";
import { ArrowUpRight, Braces, Database, Layers3 } from "lucide-react";
import personImg from "../../assets/portrait.webp";
export default function About({ compact = false }) {
  return (
    <section id="about" className="section about-section">
      <div className="container-page">
        <div className="about-grid">
          <div className="about-photo">
            <img
              src={personImg}
              alt="Adil Hassan"
              loading="lazy"
              width="400"
              height="480"
            />
            <span className="photo-label">ADIL HASSAN / THE DEVELOPER</span>
          </div>
          <div className="about-copy">
            <p className="eyebrow">02 / BEHIND THE CODE</p>
            <h2>
              Curiosity drives me.
              <br />
              <span className="subtle">Craft defines the work.</span>
            </h2>
            <p>
              I’m Adil Hassan, a full-stack web developer based in Faisalabad,
              Pakistan. I build responsive websites and applications with React,
              Node.js, Express, and MongoDB.
            </p>
            <p>
              I start with the people using the product and the job it needs to
              do. Then I shape a clear interface, connect it to a dependable
              backend, and refine the details.
            </p>
            <Link className="text-link" to={compact ? "/about" : "/#contact"}>
              {compact ? "A little more about me" : "Let’s work together"}{" "}
              <ArrowUpRight size={17} />
            </Link>
          </div>
        </div>
        <div className="skill-grid">
          <div>
            <Braces />
            <span className="eyebrow">FRONTEND</span>
            <h3>Interfaces with intent.</h3>
            <p>React · JavaScript · Responsive design</p>
          </div>
          <div>
            <Layers3 />
            <span className="eyebrow">BACKEND</span>
            <h3>Built on solid foundations.</h3>
            <p>Node.js · Express · REST APIs</p>
          </div>
          <div>
            <Database />
            <span className="eyebrow">DATABASES</span>
            <h3>Structure behind simplicity.</h3>
            <p>MongoDB · Data modeling</p>
          </div>
        </div>
      </div>
    </section>
  );
}
