import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FiAlertCircle, FiCheckCircle, FiLock, FiMail, FiPhone, FiUser } from "react-icons/fi";
import API, { getApiErrorMessage } from "../api/axios";

function Signup() {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({ fullname: "", phone: "", email: "", password: "", role: 1 });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState(false);

    const handleChange = (e) => {
        setError("");
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.fullname || !formData.phone || !formData.email || !formData.password) {
            setError("Please complete all fields.");
            return;
        }

        setLoading(true);
        try {
            const response = await API.post("/auth/signup", formData);
            if (response.data.code === 200 || response.data.code === 201) {
                setSuccess(true);
                setTimeout(() => navigate("/"), 1500);
            } else {
                setError(response.data.message || "Signup failed.");
            }
        } catch (err) {
            setError(getApiErrorMessage(err, "Server error. Try again."));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-6" style={{ background: "var(--bg-base)" }}>
            <div style={{
                width: "100%",
                maxWidth: 430,
                background: "var(--bg-surface)",
                border: "1px solid var(--border)",
                borderRadius: 8,
                padding: "32px",
                boxShadow: "0 12px 30px rgba(15,23,42,0.06)",
            }}>
                <div style={{ marginBottom: 24 }}>
                    <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 6 }}>
                        Create account
                    </h1>
                    <p style={{ fontSize: 13, color: "var(--text-secondary)" }}>
                        Register a standard user account.
                    </p>
                </div>

                {error && <Message icon={FiAlertCircle} message={error} color="var(--red)" />}
                {success && <Message icon={FiCheckCircle} message="Account created. Redirecting to sign in." color="var(--green)" />}

                <form onSubmit={handleSubmit}>
                    <InputField icon={FiUser} type="text" name="fullname" label="Full name" value={formData.fullname} onChange={handleChange} />
                    <InputField icon={FiPhone} type="tel" name="phone" label="Phone" value={formData.phone} onChange={handleChange} />
                    <InputField icon={FiMail} type="email" name="email" label="Email" value={formData.email} onChange={handleChange} />
                    <InputField icon={FiLock} type="password" name="password" label="Password" value={formData.password} onChange={handleChange} />

                    <button type="submit" disabled={loading} style={buttonStyle(loading)}>
                        {loading ? "Creating account..." : "Create account"}
                    </button>
                </form>

                <p style={{ textAlign: "center", marginTop: 18, fontSize: 13, color: "var(--text-secondary)" }}>
                    Already registered?{" "}
                    <a href="/" style={{ color: "var(--accent)", textDecoration: "none", fontWeight: 500 }}>
                        Sign in
                    </a>
                </p>
            </div>
        </div>
    );
}

function Message({ icon: Icon, message, color }) {
    return (
        <div className="flex items-center gap-2" style={{
            background: "var(--bg-elevated)",
            border: "1px solid var(--border)",
            borderRadius: 6,
            padding: "10px 12px",
            marginBottom: 16,
            color,
            fontSize: 13,
        }}>
            <Icon size={14} />
            {message}
        </div>
    );
}

function InputField({ icon: Icon, label, ...props }) {
    const [focused, setFocused] = useState(false);
    return (
        <div style={{ marginBottom: 12 }}>
            <label style={{ display: "block", marginBottom: 6, fontSize: 13, color: "var(--text-secondary)", fontWeight: 500 }}>
                {label}
            </label>
            <div className="flex items-center gap-2" style={{
                background: "var(--bg-elevated)",
                border: `1px solid ${focused ? "var(--accent)" : "var(--border)"}`,
                borderRadius: 6,
                padding: "10px 12px",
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

export default Signup;
