import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { PageLoader } from "../components/Loader";

export function ProtectedRoute({ children, feature }) {
    const { user, loading, canAccess } = useAuth();

    if (loading) return <PageLoader />;
    if (!user) return <Navigate to="/" replace />;
    if (feature && !canAccess(feature)) return <Navigate to="/dashboard" replace />;

    return children;
}

export function PublicRoute({ children }) {
    const { user, loading } = useAuth();
    if (loading) return <PageLoader />;
    if (user) return <Navigate to="/dashboard" replace />;
    return children;
}
