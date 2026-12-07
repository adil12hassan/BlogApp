import Navbar from "../../components/layout/Navbar";
import Footer from "../../components/layout/Footer";
import SEOHead from "../../components/seo/SEOHead";
import Projects from "./Projects";

export default function ProjectsPage() {
  return (
    <>
      <SEOHead
        title="Projects by Adil Hassan"
        description="Explore web applications and software projects built by Adil Hassan using React, Node.js, and modern web technologies."
        url="/projects"
      />
      <Navbar />
      <main id="main-content" tabIndex={-1}>
        <header className="container-page pt-14">
          <p className="eyebrow mb-5">THE PROJECT ARCHIVE</p>
          <h1 className="text-4xl md:text-6xl tracking-tight">
            Built with purpose.
          </h1>
        </header>
        <Projects />
      </main>
      <Footer />
    </>
  );
}
