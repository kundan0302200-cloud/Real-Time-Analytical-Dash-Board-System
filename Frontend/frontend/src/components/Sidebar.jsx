import { NavLink } from "react-router-dom";
import { FiActivity, FiAlertTriangle, FiBarChart2, FiCheckSquare, FiGrid, FiSettings, FiTerminal, FiUser, FiUsers } from "react-icons/fi";
import { useAuth } from "../context/AuthContext";
import { FEATURES } from "../utils/permissions";

const navItems = [
    { to: "/dashboard", icon: FiGrid, label: "Dashboard", feature: FEATURES.DASHBOARD },
    { to: "/analytics", icon: FiBarChart2, label: "Analytics", feature: FEATURES.ANALYTICS },
    { to: "/tasks", icon: FiCheckSquare, label: "Tasks", feature: FEATURES.TASKS },
    { to: "/users", icon: FiUsers, label: "Users", feature: FEATURES.USERS },
    { to: "/logs", icon: FiTerminal, label: "Logs", feature: FEATURES.LOGS },
    { to: "/alerts", icon: FiAlertTriangle, label: "Alerts", feature: FEATURES.ALERTS },
    { to: "/settings", icon: FiSettings, label: "Settings", feature: FEATURES.CONFIG },
    { to: "/profile", icon: FiUser, label: "Profile" },
];

function Sidebar() {
    const { canAccess } = useAuth();

    const linkBase = {
        display: "flex",
        alignItems: "center",
        gap: 10,
        padding: "9px 12px",
        borderRadius: 6,
        textDecoration: "none",
        fontFamily: "var(--font-display)",
        fontSize: 14,
        fontWeight: 500,
        color: "var(--text-secondary)",
        transition: "background 0.15s, color 0.15s, border-color 0.15s",
        border: "1px solid transparent",
        marginBottom: 2,
    };

    const activeStyle = {
        background: "var(--bg-hover)",
        border: "1px solid var(--border)",
        color: "var(--text-primary)",
    };

    return (
        <aside
            style={{
                width: 220,
                minHeight: "calc(100vh - 64px)",
                background: "var(--bg-surface)",
                borderRight: "1px solid var(--border)",
                padding: "16px 12px",
                display: "flex",
                flexDirection: "column",
                position: "sticky",
                top: 64,
                flexShrink: 0,
            }}
        >
            <div className="flex items-center gap-2 px-2 mb-8">
                <div style={{
                    width: 28,
                    height: 28,
                    background: "var(--bg-elevated)",
                    border: "1px solid var(--border)",
                    borderRadius: 6,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                }}>
                    <FiActivity size={14} color="var(--accent)" />
                </div>
                <span style={{
                    fontFamily: "var(--font-display)",
                    fontWeight: 700,
                    fontSize: 14,
                }}>
                    Analytics Dashboard
                </span>
            </div>

            <nav className="flex-1">
                <p style={{
                    fontSize: 10,
                    letterSpacing: "0.08em",
                    color: "var(--text-muted)",
                    fontFamily: "var(--font-mono)",
                    padding: "0 12px",
                    marginBottom: 8,
                    textTransform: "uppercase",
                }}>
                    Main
                </p>
                {navItems
                    .filter(item => !item.feature || canAccess(item.feature))
                    .map(({ to, icon: Icon, label }) => (
                        <NavLink
                            key={to}
                            to={to}
                            style={({ isActive }) => isActive ? { ...linkBase, ...activeStyle } : linkBase}
                            onMouseEnter={e => {
                                if (!e.currentTarget.classList.contains("active")) {
                                    e.currentTarget.style.background = "var(--bg-hover)";
                                    e.currentTarget.style.color = "var(--text-primary)";
                                }
                            }}
                            onMouseLeave={e => {
                                if (!e.currentTarget.classList.contains("active")) {
                                    e.currentTarget.style.background = "transparent";
                                    e.currentTarget.style.color = "var(--text-secondary)";
                                }
                            }}
                        >
                            <Icon size={15} />
                            {label}
                        </NavLink>
                    ))}
            </nav>

            <div style={{
                padding: "10px 12px",
                border: "1px solid var(--border)",
                borderRadius: 6,
                marginTop: 16,
            }}>
                <p style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--text-muted)" }}>
                    Version
                </p>
                <p style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--text-secondary)", marginTop: 2 }}>
                    v1.0.0
                </p>
            </div>
        </aside>
    );
}

export default Sidebar;
