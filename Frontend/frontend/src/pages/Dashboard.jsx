import { useState, useEffect } from "react";
import DashboardCard from "../components/DashboardCard";
import API, { getApiErrorMessage } from "../api/axios";
import {
    AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
    ResponsiveContainer, BarChart, Bar
} from "recharts";
import { FiUsers, FiActivity, FiCpu, FiZap, FiCircle, FiRefreshCw, FiServer, FiDatabase, FiShield } from "react-icons/fi";

// Mock real-time data (replace with API calls)
const generateData = () =>
    Array.from({ length: 14 }, (_, i) => ({
        time: `${i * 2}:00`,
        requests: Math.floor(800 + Math.random() * 1200),
        sessions: Math.floor(200 + Math.random() * 400),
        errors: Math.floor(5 + Math.random() * 25),
    }));

const activityLog = [
    { msg: "New user registered: ali@example.com", time: "2m ago", type: "user" },
    { msg: "API spike detected — 4.2K req/min", time: "5m ago", type: "warn" },
    { msg: "DB backup completed successfully", time: "12m ago", type: "ok" },
    { msg: "Login failed: unknown@mail.com", time: "18m ago", type: "error" },
    { msg: "Spring Boot service restarted", time: "34m ago", type: "info" },
];

const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
        <div style={{
            background: "var(--bg-elevated)", border: "1px solid var(--border)",
            borderRadius: 8, padding: "10px 14px",
        }}>
            <p style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--text-muted)", marginBottom: 6 }}>{label}</p>
            {payload.map(p => (
                <p key={p.name} style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: p.color }}>
                    {p.name}: {p.value.toLocaleString()}
                </p>
            ))}
        </div>
    );
};

function Dashboard() {
    const [chartData, setChartData] = useState(generateData());
    const [health, setHealth] = useState(null);
    const [healthError, setHealthError] = useState("");
    const [healthLoading, setHealthLoading] = useState(false);

    const fetchHealth = async () => {
        setHealthLoading(true);

        try {
            const response = await API.get("/features/health");
            setHealth(response.data);
            setHealthError("");
        } catch (err) {
            setHealth(null);
            setHealthError(getApiErrorMessage(err, "Unable to load system health."));
        } finally {
            setHealthLoading(false);
        }
    };

    // Simulate live data refresh
    useEffect(() => {
        const interval = setInterval(() => {
            setChartData(prev => [
                ...prev.slice(1),
                {
                    time: "now",
                    requests: Math.floor(800 + Math.random() * 1200),
                    sessions: Math.floor(200 + Math.random() * 400),
                    errors: Math.floor(5 + Math.random() * 25),
                }
            ]);
        }, 4000);
        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        fetchHealth();
        const interval = setInterval(fetchHealth, 15000);
        return () => clearInterval(interval);
    }, []);

    const cards = [
        { title: "Total Users", value: "1,240", trend: "up", trendValue: "+18 this week", icon: FiUsers, color: "accent", delay: 0 },
        { title: "Active Sessions", value: "312", trend: "up", trendValue: "+4.2%", icon: FiActivity, color: "green", delay: 80 },
        { title: "CPU Usage", value: "68%", trend: "down", trendValue: "-3% vs avg", icon: FiCpu, color: "yellow", delay: 160 },
        { title: "API Requests", value: "21K", trend: "up", trendValue: "+12% today", icon: FiZap, color: "purple", delay: 240 },
    ];

    return (
        <div style={{ padding: "28px 32px", maxWidth: 1200 }}>
            <div style={{ marginBottom: 28, animation: "fadeUp 0.4s ease" }}>
                <h1 style={{ fontSize: 24, fontWeight: 700, letterSpacing: "0", marginBottom: 4 }}>
                    Dashboard
                </h1>
                <p style={{ color: "var(--text-secondary)", fontSize: 13, fontFamily: "var(--font-mono)" }}>
                    System metrics and operational activity
                </p>
            </div>

            {/* Stat cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                {cards.map(card => <DashboardCard key={card.title} {...card} />)}
            </div>

            <SystemHealthPanel
                health={health}
                error={healthError}
                loading={healthLoading}
                onRefresh={fetchHealth}
            />

            {/* Charts row */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
                {/* Area chart — big */}
                <div style={{
                    gridColumn: "span 2",
                    background: "var(--bg-surface)",
                    border: "1px solid var(--border)",
                    borderRadius: 8, padding: "20px",
                    animation: "fadeUp 0.25s ease 0.1s both",
                }}>
                    <div className="flex items-center justify-between mb-5">
                        <h3 style={{ fontWeight: 700, fontSize: 14, letterSpacing: "0" }}>
                            API Requests & Sessions
                        </h3>
                        <div className="flex items-center gap-1"
                            style={{
                                background: "var(--bg-elevated)", border: "1px solid var(--border)",
                                borderRadius: 6, padding: "3px 10px",
                            }}>
                            <FiCircle size={6} fill="var(--green)" color="var(--green)" />
                            <span style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--green)" }}>Live</span>
                        </div>
                    </div>
                    <ResponsiveContainer width="100%" height={200}>
                        <AreaChart data={chartData}>
                            <defs>
                                <linearGradient id="reqGrad" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#9400d3" stopOpacity={0.24} />
                                    <stop offset="95%" stopColor="#9400d3" stopOpacity={0} />
                                </linearGradient>
                                <linearGradient id="sesGrad" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
                            <XAxis dataKey="time" tick={{ fontFamily: "var(--font-mono)", fontSize: 10, fill: "var(--text-muted)" }} axisLine={false} tickLine={false} />
                            <YAxis tick={{ fontFamily: "var(--font-mono)", fontSize: 10, fill: "var(--text-muted)" }} axisLine={false} tickLine={false} />
                            <Tooltip content={<CustomTooltip />} />
                            <Area type="monotone" dataKey="requests" stroke="#9400d3" fill="url(#reqGrad)" strokeWidth={2} dot={false} name="Requests" />
                            <Area type="monotone" dataKey="sessions" stroke="#10b981" fill="url(#sesGrad)" strokeWidth={2} dot={false} name="Sessions" />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>

                {/* Bar chart — errors */}
                <div style={{
                    background: "var(--bg-surface)",
                    border: "1px solid var(--border)",
                    borderRadius: 8, padding: "20px",
                    animation: "fadeUp 0.25s ease 0.15s both",
                }}>
                    <h3 style={{ fontWeight: 700, fontSize: 14, letterSpacing: "0", marginBottom: 20 }}>
                        Error Rate
                    </h3>
                    <ResponsiveContainer width="100%" height={200}>
                        <BarChart data={chartData.slice(-7)}>
                            <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
                            <XAxis dataKey="time" tick={{ fontFamily: "var(--font-mono)", fontSize: 10, fill: "var(--text-muted)" }} axisLine={false} tickLine={false} />
                            <YAxis tick={{ fontFamily: "var(--font-mono)", fontSize: 10, fill: "var(--text-muted)" }} axisLine={false} tickLine={false} />
                            <Tooltip content={<CustomTooltip />} />
                            <Bar dataKey="errors" fill="#ed80e9" opacity={0.75} radius={[3, 3, 0, 0]} name="Errors" />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Activity log */}
            <div style={{
                background: "var(--bg-surface)",
                border: "1px solid var(--border)",
                borderRadius: 8, padding: "20px",
                animation: "fadeUp 0.25s ease 0.2s both",
            }}>
                <h3 style={{ fontWeight: 700, fontSize: 14, marginBottom: 16, letterSpacing: "0" }}>
                    Activity Log
                </h3>
                <div className="flex flex-col gap-2">
                    {activityLog.map((item, i) => {
                        const dotColor = {
                            user: "var(--accent)", warn: "var(--yellow)",
                            ok: "var(--green)", error: "var(--red)", info: "var(--text-muted)"
                        }[item.type];
                        return (
                            <div key={i} className="flex items-center justify-between"
                                style={{
                                    padding: "9px 14px",
                                    borderRadius: 8,
                                    border: "1px solid var(--border)",
                                    background: "var(--bg-elevated)",
                                }}>
                                <div className="flex items-center gap-3">
                                    <FiCircle size={6} fill={dotColor} color={dotColor} />
                                    <span style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--text-secondary)" }}>
                                        {item.msg}
                                    </span>
                                </div>
                                <span style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--text-muted)", flexShrink: 0 }}>
                                    {item.time}
                                </span>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}

function SystemHealthPanel({ health, error, loading, onRefresh }) {
    const services = health?.services || [];
    const summary = health?.summary || {};
    const status = health?.status || "UNKNOWN";
    const statusStyle = getStatusStyle(status);

    const serviceIcon = {
        "FastAPI Gateway": FiShield,
        "Spring Boot Core": FiServer,
        "PostgreSQL Database": FiDatabase,
    };

    return (
        <div style={{
            background: "var(--bg-surface)",
            border: "1px solid var(--border)",
            borderRadius: 8,
            marginBottom: 24,
            padding: 20,
            animation: "fadeUp 0.25s ease 0.08s both",
        }}>
            <div className="flex items-center justify-between" style={{ gap: 16, marginBottom: 16 }}>
                <div>
                    <h3 style={{ fontWeight: 700, fontSize: 14, letterSpacing: "0", marginBottom: 4 }}>
                        System Health
                    </h3>
                    <p style={{ color: "var(--text-secondary)", fontFamily: "var(--font-mono)", fontSize: 11 }}>
                        {health?.checkedAt ? `Last checked ${new Date(health.checkedAt).toLocaleTimeString()}` : "Waiting for health check"}
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <span style={{
                        background: statusStyle.bg,
                        border: `1px solid ${statusStyle.border}`,
                        borderRadius: 6,
                        color: statusStyle.color,
                        fontFamily: "var(--font-mono)",
                        fontSize: 11,
                        fontWeight: 700,
                        padding: "6px 10px",
                    }}>
                        {status}
                    </span>
                    <button type="button" onClick={onRefresh} disabled={loading} style={{
                        alignItems: "center",
                        background: "var(--bg-elevated)",
                        border: "1px solid var(--border)",
                        borderRadius: 6,
                        color: "var(--text-secondary)",
                        cursor: loading ? "not-allowed" : "pointer",
                        display: "flex",
                        height: 32,
                        justifyContent: "center",
                        width: 32,
                    }}>
                        <FiRefreshCw size={14} style={{ animation: loading ? "spin 1s linear infinite" : "none" }} />
                    </button>
                </div>
            </div>

            {error && (
                <div style={{
                    background: "rgba(220,38,38,0.06)",
                    border: "1px solid rgba(220,38,38,0.18)",
                    borderRadius: 6,
                    color: "var(--red)",
                    fontSize: 13,
                    marginBottom: 14,
                    padding: "10px 12px",
                }}>
                    {error}
                </div>
            )}

            <div style={{
                display: "grid",
                gap: 12,
                gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            }}>
                {services.map(service => {
                    const Icon = serviceIcon[service.name] || FiServer;
                    const style = getStatusStyle(service.status);

                    return (
                        <div key={service.name} style={{
                            background: "var(--bg-elevated)",
                            border: "1px solid var(--border)",
                            borderRadius: 8,
                            padding: 14,
                        }}>
                            <div className="flex items-center justify-between" style={{ gap: 12, marginBottom: 10 }}>
                                <div className="flex items-center gap-2">
                                    <Icon size={15} style={{ color: style.color }} />
                                    <span style={{ fontSize: 13, fontWeight: 700 }}>{service.name}</span>
                                </div>
                                <span style={{
                                    color: style.color,
                                    fontFamily: "var(--font-mono)",
                                    fontSize: 11,
                                    fontWeight: 700,
                                }}>
                                    {service.status}
                                </span>
                            </div>
                            <p style={{ color: "var(--text-muted)", fontSize: 12 }}>
                                {service.detail}
                            </p>
                        </div>
                    );
                })}
            </div>

            <div className="flex gap-4" style={{ flexWrap: "wrap", marginTop: 14 }}>
                <HealthCount label="Metrics" value={summary.metricsCount ?? 0} />
                <HealthCount label="Alerts" value={summary.alertsCount ?? 0} />
                <HealthCount label="Logs" value={summary.logsCount ?? 0} />
            </div>
        </div>
    );
}

function HealthCount({ label, value }) {
    return (
        <div className="flex items-center gap-2" style={{
            background: "var(--bg-elevated)",
            border: "1px solid var(--border)",
            borderRadius: 6,
            padding: "7px 10px",
        }}>
            <span style={{ color: "var(--text-muted)", fontFamily: "var(--font-mono)", fontSize: 10, textTransform: "uppercase" }}>
                {label}
            </span>
            <span style={{ color: "var(--text-primary)", fontWeight: 800, fontSize: 14 }}>
                {value}
            </span>
        </div>
    );
}

function getStatusStyle(status) {
    const normalized = String(status || "").toUpperCase();

    if (normalized === "UP") {
        return { bg: "var(--green-glow)", border: "rgba(4,120,87,0.24)", color: "var(--green)" };
    }

    if (normalized === "DEGRADED" || normalized === "UNKNOWN") {
        return { bg: "rgba(180,83,9,0.08)", border: "rgba(180,83,9,0.24)", color: "var(--yellow)" };
    }

    return { bg: "rgba(220,38,38,0.08)", border: "rgba(220,38,38,0.24)", color: "var(--red)" };
}

export default Dashboard;
