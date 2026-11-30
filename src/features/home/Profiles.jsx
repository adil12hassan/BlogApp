import { CardSkeletons } from '../../components/ui/LoadingSkeleton';
import { publicFetch } from '../../lib/publicCache';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import API_BASE_URL from '../../lib/api';
import SectionTitle from '../../components/ui/SectionTitle';
import EntryCard from '../../components/ui/EntryCard';

export default function Profiles({ preview = false }) {
    const [profiles, setProfiles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const controller = new AbortController();
        publicFetch(`${API_BASE_URL}/profiles`, { signal: controller.signal })
            .then(async (response) => {
                const data = await response.json().catch(() => []);
                if (!response.ok) throw new Error(data.message || 'Could not load profiles.');
                setProfiles(Array.isArray(data) ? data : []);
            })
            .catch((fetchError) => { if (fetchError.name !== 'AbortError') setError(fetchError.message); })
            .finally(() => { if (!controller.signal.aborted) setLoading(false); });
        return () => controller.abort();
    }, [preview]);

    const visibleProfiles = preview ? profiles.slice(0, 3) : profiles;
    return <section id="profiles" className="section bg-surface-soft dark:bg-surface-dark-soft">
        <div className="container-page">
            <SectionTitle heading="My" accent="Profiles" />
            {loading && <CardSkeletons />}
            {error && <p role="alert" className="mb-6 text-center text-sm text-red-500">{error}</p>}
            {!loading && !error && profiles.length === 0 && <p className="text-center text-sm text-ink-muted">Profiles will appear here soon.</p>}
            {visibleProfiles.length > 0 && <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">{visibleProfiles.map((profile) => <EntryCard key={profile._id} category={profile.category || 'Profile'} title={profile.title} desc={profile.description} icon={profile.icon} link={profile.url} linkLabel="Open profile" />)}</div>}
            {preview && <div className="mt-10 text-center"><Link to="/profiles" className="btn-outline">Explore profiles<i className="fa-solid fa-arrow-right text-xs" /></Link></div>}
        </div>
    </section>;
}
