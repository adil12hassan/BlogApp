import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import services from "./serviceCatalog";
export default function Services() {
  return (
    <section id="services" className="section services-section">
      <div className="container-page">
        <div className="section-heading">
          <div>
            <p className="eyebrow">03 / WHAT I DO</p>
            <h2>
              From first idea
              <br />
              <span className="subtle">to the final detail.</span>
            </h2>
          </div>
          <Link to="/services" className="text-link">
            All services <ArrowUpRight size={17} />
          </Link>
        </div>
        <div className="service-grid">
          {services.slice(0, 3).map((service) => (
            <Link
              to="/#contact"
              state={{ service: service.title }}
              className="service-tile"
              key={service.number}
            >
              <div className="service-top">
                <span className="eyebrow">/{service.number}</span>
                <ArrowUpRight size={22} />
              </div>
              <i className={service.icon} aria-hidden="true" />
              <h3>{service.title}</h3>
              <p>{service.desc}</p>
              <span className="service-action">
                LET’S DISCUSS YOUR PROJECT <ArrowUpRight size={14} />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
