import LoadingSkeleton from '../../components/ui/LoadingSkeleton';
import { Navigate, useLocation } from 'react-router-dom';
import { useUserAuth } from './useUserAuth';

export default function ProtectedUserRoute({ children }) {
    const { user, loading } = useUserAuth();
    const location = useLocation();

    if (loading) {
        return <LoadingSkeleton />;
    }
    if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
    return children;
}
