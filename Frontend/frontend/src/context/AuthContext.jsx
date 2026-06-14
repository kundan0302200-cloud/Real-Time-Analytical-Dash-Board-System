import { createContext, useContext, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { canAccessFeature } from "../utils/permissions";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem("token");
        const role = localStorage.getItem("role");
        if (token && role) {
            setUser({ token, role: parseInt(role) });
        }
        setLoading(false);
    }, []);

    const login = (token, role) => {
        localStorage.setItem("token", token);
        localStorage.setItem("role", role);
        setUser({ token, role: parseInt(role) });
    };

    const logout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("role");
        setUser(null);
    };

    const isUser = () => user?.role === 1;
    const isManager = () => user?.role === 2;
    const isAdmin = () => user?.role === 3;
    const canAccess = (feature) => canAccessFeature(user?.role, feature);

    return (
        <AuthContext.Provider value={{ user, login, logout, isUser, isManager, isAdmin, canAccess, loading }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
    return ctx;
}

export default AuthContext;
