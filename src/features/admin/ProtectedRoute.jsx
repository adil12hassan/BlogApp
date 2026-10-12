import { Navigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import API_BASE_URL from '../../lib/api';

const ProtectedRoute = ({ children }) => {
    const [state, setState] = useState('loading');
    useEffect(() => {
        fetch(`${API_BASE_URL}/auth/session`, { credentials: 'include' })
            .then((res) => setState(res.ok ? 'authenticated' : 'guest'))
            .catch(() => setState('guest'));
    }, []);
    if (state === 'loading') return <div className="p-8">Loading session…</div>;
    return state === 'authenticated' ? children : <Navigate to="/admin" replace />;
};

export default ProtectedRoute;
