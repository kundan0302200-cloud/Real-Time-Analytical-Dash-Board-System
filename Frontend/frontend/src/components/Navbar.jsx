import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getRoleLabel } from "../utils/helpers";
import { FiBell, FiSearch, FiLogOut, FiUser } from "react-icons/fi";

function Navbar({ onMenuToggle }) {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [dropdownOpen, setDropdownOpen] = useState(false);

    const handleLogout = () => {
        logout();
        navigate("/");
    };

    return (
        <nav
            className="flex items-center justify-between px-6 h-16"
            style={{
                background: "var(--bg-surface)",
                borderBottom: "1px solid var(--border)",
                position: "sticky",
                top: 0,
                zIndex: 40,
            }}
        >
            {/* Left: Search */}
            <div className="flex items-center gap-3"
                style={{
                    background: "var(--bg-elevated)",
                    border: "1px solid var(--border)",
                    borderRadius: 6,
                    padding: "7px 14px",
                    width: 260,
                }}>
                <FiSearch size={14} style={{ color: "var(--text-muted)" }} />
                <input
                    placeholder="Search..."
                    style={{
                        background: "transparent",
                        border: "none",
                        outline: "none",
                        color: "var(--text-secondary)",
                        fontFamily: "var(--font-mono)",
                        fontSize: 13,
                        width: "100%",
                    }}
                />
            </div>

            {/* Right: Actions */}
            <div className="flex items-center gap-3">
                {/* Notifications */}
                <button
                    style={{
                        background: "var(--bg-elevated)",
                        border: "1px solid var(--border)",
                        borderRadius: 6,
                        padding: "8px",
                        cursor: "pointer",
                        color: "var(--text-secondary)",
                        position: "relative",
                    }}
                >
                    <FiBell size={16} />
                    <span
                        style={{
                            position: "absolute", top: 6, right: 6,
                            width: 6, height: 6,
                            background: "var(--accent)",
                            borderRadius: "50%",
                        }}
                    />
                </button>

                {/* User menu */}
                <div style={{ position: "relative" }}>
                    <button
                        onClick={() => setDropdownOpen(v => !v)}
                        className="flex items-center gap-2"
                        style={{
                            background: "var(--bg-elevated)",
                            border: "1px solid var(--border)",
                            borderRadius: 8,
                            padding: "6px 12px",
                            cursor: "pointer",
                            color: "var(--text-primary)",
                        }}
                    >
                        <div
                            style={{
                                width: 26, height: 26,
                                borderRadius: "50%",
                                background: "var(--bg-elevated)",
                                border: "1px solid var(--border)",
                                display: "flex", alignItems: "center", justifyContent: "center",
                            }}>
                            <FiUser size={12} style={{ color: "var(--accent)" }} />
                        </div>
                        <span style={{ fontFamily: "var(--font-display)", fontSize: 13, fontWeight: 500 }}>
                            {getRoleLabel(user?.role)}
                        </span>
                    </button>

                    {dropdownOpen && (
                        <div
                            style={{
                                position: "absolute", right: 0, top: "calc(100% + 8px)",
                                background: "var(--bg-elevated)",
                                border: "1px solid var(--border)",
                                borderRadius: 8,
                                padding: "6px",
                                minWidth: 160,
                                zIndex: 100,
                                boxShadow: "0 12px 24px rgba(15,23,42,0.08)",
                                animation: "fadeUp 0.15s ease",
                            }}
                        >
                            <button
                                onClick={() => { navigate("/profile"); setDropdownOpen(false); }}
                                className="flex items-center gap-2 w-full text-left"
                                style={{
                                    padding: "8px 12px", borderRadius: 6, border: "none",
                                    background: "transparent", color: "var(--text-secondary)",
                                    cursor: "pointer", fontSize: 13, fontFamily: "var(--font-display)",
                                    transition: "all 0.15s",
                                }}
                                onMouseEnter={e => e.currentTarget.style.background = "var(--bg-hover)"}
                                onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                            >
                                <FiUser size={13} /> Profile
                            </button>
                            <div style={{ height: 1, background: "var(--border)", margin: "4px 0" }} />
                            <button
                                onClick={handleLogout}
                                className="flex items-center gap-2 w-full text-left"
                                style={{
                                    padding: "8px 12px", borderRadius: 6, border: "none",
                                    background: "transparent", color: "var(--red)",
                                    cursor: "pointer", fontSize: 13, fontFamily: "var(--font-display)",
                                    transition: "all 0.15s",
                                }}
                                onMouseEnter={e => e.currentTarget.style.background = "rgba(239,68,68,0.08)"}
                                onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                            >
                                <FiLogOut size={13} /> Logout
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </nav>
    );
}

export default Navbar;
