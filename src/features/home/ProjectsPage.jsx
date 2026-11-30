import Navbar from '../../components/layout/Navbar';
import Footer from '../../components/layout/Footer';
import SEOHead from '../../components/seo/SEOHead';
import Projects from './Projects';

export default function ProjectsPage() {
    return <><SEOHead title="Projects by Adil Hassan" description="Explore web applications and software projects built by Adil Hassan using React, Node.js, and modern web technologies." url="/projects" /><Navbar /><main id="main-content" tabIndex={-1}><Projects /></main><Footer /></>;
}
