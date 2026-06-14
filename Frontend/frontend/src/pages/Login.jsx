import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FiAlertCircle, FiLock, FiMail } from "react-icons/fi";
import API, { getApiErrorMessage } from "../api/axios";
import { useAuth } from "../context/AuthContext";

function Login() {
    const navigate = useNavigate();
    const { login } = useAuth();
    const [formData, setFormData] = useState({ email: "", password: "" });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleChange = (e) => {
        setError("");
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.email || !formData.password) {
            setError("Please enter your email and password.");
            return;
        }

        setLoading(true);
        try {
            const response = await API.post("/auth/signin", formData);
            if (response.data.code === 200) {
                login(response.data.jwt, response.data.role);
                navigate("/dashboard");
            } else {
                setError(response.data.message || "Login failed. Check your credentials.");
            }
        } catch (err) {
            setError(getApiErrorMessage(err));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-6" style={{ background: "var(--bg-base)" }}>
            <div style={{
                width: "100%",
                maxWidth: 400,
                background: "var(--bg-surface)",
                border: "1px solid var(--border)",
                borderRadius: 8,
                padding: "32px",
                boxShadow: "0 12px 30px rgba(15,23,42,0.06)",
            }}>
                <div style={{ marginBottom: 28 }}>
                    <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 6 }}>
                        Sign in
                    </h1>
                    <p style={{ fontSize: 13, color: "var(--text-secondary)" }}>
                        Access the analytics dashboard.
                    </p>
                </div>

                {error && <Message type="error" message={error} />}

                <form onSubmit={handleSubmit}>
                    <InputField icon={FiMail} type="email" name="email" label="Email" value={formData.email} onChange={handleChange} />
                    <InputField icon={FiLock} type="password" name="password" label="Password" value={formData.password} onChange={handleChange} />

                    <button type="submit" disabled={loading} style={buttonStyle(loading)}>
                        {loading ? "Signing in..." : "Sign in"}
                    </button>
                </form>

                <p style={{ textAlign: "center", marginTop: 18, fontSize: 13, color: "var(--text-secondary)" }}>
                    Need an account?{" "}
                    <a href="/signup" style={{ color: "var(--accent)", textDecoration: "none", fontWeight: 500 }}>
                        Create one
                    </a>
                </p>
            </div>
        </div>
    );
}

function Message({ message }) {
    return (
        <div className="flex items-center gap-2" style={{
            background: "rgba(220,38,38,0.06)",
            border: "1px solid rgba(220,38,38,0.18)",
            borderRadius: 6,
            padding: "10px 12px",
            marginBottom: 16,
            color: "var(--red)",
            fontSize: 13,
        }}>
            <FiAlertCircle size={14} />
            {message}
        </div>
    );
}

function InputField({ icon: Icon, label, ...props }) {
    const [focused, setFocused] = useState(false);
    return (
        <div style={{ marginBottom: 14 }}>
            <label style={{ display: "block", marginBottom: 6, fontSize: 13, color: "var(--text-secondary)", fontWeight: 500 }}>
                {label}
            </label>
            <div className="flex items-center gap-2" style={{
                background: "var(--bg-elevated)",
                border: `1px solid ${focused ? "var(--accent)" : "var(--border)"}`,
                borderRadius: 6,
                padding: "10px 12px",
                transition: "border-color 0.15s",
            }}>
                <Icon size={14} style={{ color: "var(--text-muted)", flexShrink: 0 }} />
                <input
                    {...props}
                    onFocus={() => setFocused(true)}
                    onBlur={() => setFocused(false)}
                    style={{
                        background: "transparent",
                        border: "none",
                        outline: "none",
                        color: "var(--text-primary)",
                        fontFamily: "var(--font-display)",
                        fontSize: 14,
                        width: "100%",
                    }}
                />
            </div>
        </div>
    );
}

function buttonStyle(loading) {
    return {
        width: "100%",
        padding: "11px",
        background: loading ? "var(--border-bright)" : "var(--accent)",
        border: "none",
        borderRadius: 6,
        color: "white",
        fontWeight: 600,
        fontSize: 14,
        cursor: loading ? "not-allowed" : "pointer",
        fontFamily: "var(--font-display)",
    };
}

export default Login;
