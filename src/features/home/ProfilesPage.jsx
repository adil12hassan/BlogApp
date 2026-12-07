import Navbar from "../../components/layout/Navbar";
import Footer from "../../components/layout/Footer";
import SEOHead from "../../components/seo/SEOHead";
import Profiles from "./Profiles";

export default function ProfilesPage() {
  return (
    <>
      <SEOHead
        title="Profiles and Links | Adil Hassan"
        description="Find Adil Hassan on GitHub, LinkedIn, and professional platforms."
        url="/profiles"
      />
      <Navbar />
      <main id="main-content" tabIndex={-1}>
        <header className="container-page pt-14">
          <p className="eyebrow mb-5">CODE, COMMUNITY & CONNECTION</p>
          <h1 className="text-4xl md:text-6xl tracking-tight">
            Across the internet.
          </h1>
        </header>
        <Profiles />
      </main>
      <Footer />
    </>
  );
}
