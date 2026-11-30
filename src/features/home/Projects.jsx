import { CardSkeletons } from '../../components/ui/LoadingSkeleton';
import { publicFetch } from '../../lib/publicCache';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import API_BASE_URL from '../../lib/api';
import SectionTitle from '../../components/ui/SectionTitle';
import EntryCard from '../../components/ui/EntryCard';

export default function Projects({ preview = false }) {
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const controller = new AbortController();
        publicFetch(`${API_BASE_URL}/projects`, { signal: controller.signal })
            .then(async (response) => {
                const data = await response.json().catch(() => []);
                if (!response.ok) throw new Error(data.message || 'Could not load projects.');
                setProjects(Array.isArray(data) ? data : []);
            })
            .catch((fetchError) => { if (fetchError.name !== 'AbortError') setError(fetchError.message); })
            .finally(() => { if (!controller.signal.aborted) setLoading(false); });
        return () => controller.abort();
    }, [preview]);

    const visibleProjects = preview ? projects.slice(0, 3) : projects;
    return <section id="projects" className="section">
        <div className="container-page">
            <SectionTitle heading="My" accent="Projects" />
            {loading && <CardSkeletons />}
            {error && <p role="alert" className="mb-6 text-center text-sm text-red-500">{error}</p>}
            {!loading && !error && projects.length === 0 && <p className="text-center text-sm text-ink-muted">Projects will appear here soon.</p>}
            {visibleProjects.length > 0 && <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">{visibleProjects.map((project) => <EntryCard key={project._id} category={project.category || 'Project'} title={project.title} desc={project.description} image={project.image} link={project.demoUrl || project.repositoryUrl} linkLabel={project.demoUrl ? 'View live project' : 'View repository'} />)}</div>}
            {preview && <div className="mt-10 text-center"><Link to="/projects" className="btn-outline">Explore projects<i className="fa-solid fa-arrow-right text-xs" /></Link></div>}
        </div>
    </section>;
}
