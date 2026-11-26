import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function ProtectedRoute({ children, librarianOnly = false }) {
    const { isAuthenticated, isLibrarian, loading } = useAuth();

    if (loading) {
        return <p>Duke u ngarkuar...</p>;
    }

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    if (librarianOnly && !isLibrarian) {
        return <p>Not allowed — nuk keni leje per te pare kete faqe.</p>;
    }

    return children;
}