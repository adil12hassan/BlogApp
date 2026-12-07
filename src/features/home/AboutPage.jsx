import Navbar from "../../components/layout/Navbar";
import Footer from "../../components/layout/Footer";
import SEOHead from "../../components/seo/SEOHead";
import About from "./About";

export default function AboutPage() {
  return (
    <>
      <SEOHead
        title="About Adil Hassan | Full-Stack Web Developer"
        description="Learn about Adil Hassan, a full-stack web developer in Faisalabad, Pakistan, his skills, background, and approach to building useful web products."
        url="/about"
      />
      <Navbar />
      <main id="main-content" tabIndex={-1}>
        <header className="container-page pt-14">
          <p className="eyebrow mb-5">THE PERSON & THE PROCESS</p>
          <h1 className="text-4xl md:text-6xl tracking-tight">
            Behind the code.
          </h1>
        </header>
        <About />
      </main>
      <Footer />
    </>
  );
}
