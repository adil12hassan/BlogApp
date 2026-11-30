import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Navbar from "../../components/layout/Navbar";
import Footer from "../../components/layout/Footer";
import SEOHead from "../../components/seo/SEOHead";
import Hero from "./Hero";
import About from "./About";
import Services from "./Services";
import Profiles from "./Profiles";
import Projects from "./Projects";
import Blog from "./Blog";
import Contact from "./Contact";

export default function HomePage() {
    const location = useLocation();

    useEffect(() => {
        if (!location.hash) return undefined;
        const frame = window.requestAnimationFrame(() => {
            document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'smooth' });
        });
        return () => window.cancelAnimationFrame(frame);
    }, [location.hash]);

    return (
        <>
            <SEOHead
                title="Adil Hassan | Full-Stack Developer & Portfolio"
                description="Explore Adil Hassan's portfolio, React and Node.js projects, web development services, and coding articles. Based in Faisalabad, Pakistan."
                url="/"
                keywords="Adil Hassan, Adil Hassan web developer, adil12hassan, full-stack developer Faisalabad, web developer Pakistan, MERN stack developer Pakistan, React developer, Node.js developer, MongoDB developer, CodeWithHassan"
                structuredData={{
                    "@context": "https://schema.org",
                    "@graph": [
                        {
                            "@type": "WebSite",
                            "@id": "https://code-with-hassan-phi.vercel.app/#website",
                            "url": "https://code-with-hassan-phi.vercel.app/",
                            "name": "CodeWithHassan",
                            "alternateName": "Adil Hassan Portfolio and Blog",
                            "inLanguage": "en"
                        },
                        {
                            "@type": "Person",
                            "@id": "https://code-with-hassan-phi.vercel.app/#adil-hassan",
                            "name": "Adil Hassan",
                            "alternateName": ["adil12hassan", "adil-12-hassan"],
                            "url": "https://code-with-hassan-phi.vercel.app/",
                            "image": "https://code-with-hassan-phi.vercel.app/profile.png",
                            "jobTitle": "Full-Stack Web Developer",
                            "description": "Adil Hassan is a full-stack web developer based in Faisalabad, Pakistan, working with React, Node.js, Express, and MongoDB.",
                            "sameAs": [
                                "https://github.com/adil-12-hassan/",
                                "https://www.linkedin.com/in/adil12hassan/",
                                "https://www.youtube.com/channel/UCzT4olXB1mfr2Dk6qhy0WEA",
                                "https://www.instagram.com/adil12hassan/",
                                "https://twitter.com/adil12hassan"
                            ]
                        }
                    ]
                }}
            />
            <Navbar />
            <main id="main-content" tabIndex={-1}>
            <Hero />
            <About compact />
            <Services />
            <Profiles preview />
            <Projects preview />
            <Blog />
            <Contact key={location.state?.service || 'general'} />
            </main>
            <Footer />
        </>
    )
}
