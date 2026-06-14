import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FiHash, FiKey, FiLogOut, FiMail, FiPhone, FiShield, FiUser } from "react-icons/fi";
import API, { getApiErrorMessage } from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { getRoleBadgeStyle, getRoleLabel } from "../utils/helpers";

function Profile() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const activeRole = profile?.role ?? user?.role;
    const badge = getRoleBadgeStyle(activeRole);

    useEffect(() => {
        async function fetchProfile() {
            try {
                const response = await API.get("/auth/profile");

                if (response.data.code === 200) {
                    setProfile(response.data.user);
                    setError("");
                } else {
                    setError(response.data.message || "Failed to load profile.");
                }
            } catch (err) {
                setError(getApiErrorMessage(err, "Failed to load profile."));
            } finally {
                setLoading(false);
            }
        }

        fetchProfile();
    }, []);

    const handleLogout = () => {
        logout();
        navigate("/");
    };

    return (
        <div style={{ padding: "28px 32px", maxWidth: 720 }}>
            <div style={{ marginBottom: 28, animation: "fadeUp 0.4s ease" }}>
                <h1 style={{ fontSize: 24, fontWeight: 700, letterSpacing: "0" }}>
                    Profile
                </h1>
            </div>

            {error && (
                <div style={{
                    background: "rgba(239,68,68,0.08)",
                    border: "1px solid rgba(239,68,68,0.25)",
                    borderRadius: 8,
                    color: "var(--red)",
                    fontSize: 13,
                    marginBottom: 16,
                    padding: "10px 14px",
                }}>
                    {error}
                </div>
            )}

            <div style={{
                background: "var(--bg-surface)",
                border: "1px solid var(--border)",
                borderRadius: 8,
                padding: "28px",
                marginBottom: 16,
                animation: "fadeUp 0.4s ease 0.1s both",
            }}>
                <div className="flex items-center gap-5">
                    <div style={{
                        width: 64,
                        height: 64,
                        borderRadius: 8,
                        background: "var(--accent-glow)",
                        border: "2px solid var(--accent)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                    }}>
                        <FiUser size={26} style={{ color: "var(--accent)" }} />
                    </div>
                    <div>
                        <h2 style={{ fontSize: 18, fontWeight: 700, letterSpacing: "0", marginBottom: 4 }}>
                            {loading ? "Loading..." : profile?.fullname || "Logged In User"}
                        </h2>
                        <span style={{
                            background: badge.bg,
                            color: badge.color,
                            border: `1px solid ${badge.border}`,
                            padding: "3px 12px",
                            borderRadius: 20,
                            fontSize: 11,
                            fontFamily: "var(--font-mono)",
                        }}>
                            {getRoleLabel(activeRole)}
                        </span>
                    </div>
                </div>
            </div>

            <div className="flex flex-col gap-3" style={{ animation: "fadeUp 0.4s ease 0.2s both" }}>
                <InfoRow icon={FiHash} label="User ID" value={profile?.id ? `#${profile.id}` : "N/A"} mono />
                <InfoRow icon={FiUser} label="Full Name" value={profile?.fullname || "N/A"} />
                <InfoRow icon={FiMail} label="Email" value={profile?.email || "N/A"} mono />
                <InfoRow icon={FiPhone} label="Phone" value={profile?.phone || "N/A"} mono />
                <InfoRow icon={FiShield} label="Role" value={getRoleLabel(activeRole)} />
                <InfoRow icon={FiKey} label="Token" value={user?.token ? "****************" : "N/A"} mono />
            </div>

            <button
                onClick={handleLogout}
                className="flex items-center gap-2 mt-6"
                style={{
                    background: "rgba(239,68,68,0.1)",
                    border: "1px solid rgba(239,68,68,0.3)",
                    color: "var(--red)",
                    borderRadius: 10,
                    padding: "11px 20px",
                    cursor: "pointer",
                    fontFamily: "var(--font-display)",
                    fontWeight: 600,
                    fontSize: 13,
                    transition: "all 0.15s",
                    animation: "fadeUp 0.4s ease 0.3s both",
                }}
                onMouseEnter={e => e.currentTarget.style.background = "rgba(239,68,68,0.18)"}
                onMouseLeave={e => e.currentTarget.style.background = "rgba(239,68,68,0.1)"}
            >
                <FiLogOut size={14} /> Sign Out
            </button>
        </div>
    );
}

function InfoRow({ icon: Icon, label, value, mono }) {
    return (
        <div className="flex items-center justify-between"
            style={{
                background: "var(--bg-surface)",
                border: "1px solid var(--border)",
                borderRadius: 10,
                padding: "14px 18px",
            }}>
            <div className="flex items-center gap-3">
                <Icon size={14} style={{ color: "var(--text-muted)" }} />
                <span style={{ fontSize: 13, color: "var(--text-secondary)", fontFamily: "var(--font-display)" }}>
                    {label}
                </span>
            </div>
            <span style={{
                fontSize: 13,
                color: "var(--text-primary)",
                fontFamily: mono ? "var(--font-mono)" : "var(--font-display)",
                fontWeight: mono ? 400 : 600,
            }}>
                {value}
            </span>
        </div>
    );
}

export default Profile;
