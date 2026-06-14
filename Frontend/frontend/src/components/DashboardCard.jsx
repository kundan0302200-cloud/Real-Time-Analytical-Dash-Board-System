import { FiTrendingUp, FiTrendingDown, FiMinus } from "react-icons/fi";

function DashboardCard({ title, value, trend, trendValue, icon: Icon, color = "accent", delay = 0 }) {
    const colorMap = {
        accent: { main: "var(--accent)", glow: "var(--accent-glow)", border: "rgba(148,0,211,0.18)" },
        green: { main: "var(--green)", glow: "var(--green-glow)", border: "rgba(16,185,129,0.2)" },
        yellow: { main: "var(--yellow)", glow: "rgba(245,158,11,0.15)", border: "rgba(245,158,11,0.2)" },
        purple: { main: "var(--purple)", glow: "rgba(237,128,233,0.16)", border: "rgba(237,128,233,0.24)" },
        red: { main: "var(--red)", glow: "rgba(239,68,68,0.15)", border: "rgba(239,68,68,0.2)" },
    };

    const c = colorMap[color] || colorMap.accent;

    const trendIcon = trend === "up"
        ? <FiTrendingUp size={11} />
        : trend === "down"
            ? <FiTrendingDown size={11} />
            : <FiMinus size={11} />;

    const trendColor = trend === "up"
        ? "var(--green)"
        : trend === "down"
            ? "var(--red)"
            : "var(--text-muted)";

    return (
        <div
            style={{
                background: "var(--bg-surface)",
                border: `1px solid var(--border)`,
                borderRadius: 8,
                padding: "18px",
                cursor: "default",
                transition: "border-color 0.15s ease, box-shadow 0.15s ease",
                opacity: 0,
                animation: `fadeUp 0.25s ease ${delay}ms forwards`,
                position: "relative",
                overflow: "hidden",
            }}
            onMouseEnter={e => {
                e.currentTarget.style.borderColor = "var(--border-bright)";
                e.currentTarget.style.boxShadow = "0 1px 2px rgba(15,23,42,0.06)";
            }}
            onMouseLeave={e => {
                e.currentTarget.style.borderColor = "var(--border)";
                e.currentTarget.style.boxShadow = "none";
            }}
        >
            <div className="flex items-start justify-between">
                <div>
                    <p style={{
                        fontFamily: "var(--font-mono)",
                        fontSize: 10,
                        color: "var(--text-muted)",
                        textTransform: "uppercase",
                        letterSpacing: "0.04em",
                        marginBottom: 10,
                    }}>
                        {title}
                    </p>
                    <p style={{
                        fontFamily: "var(--font-display)",
                        fontSize: 28,
                        fontWeight: 700,
                        color: "var(--text-primary)",
                        lineHeight: 1,
                        letterSpacing: "0",
                    }}>
                        {value}
                    </p>
                    {trendValue && (
                        <div className="flex items-center gap-1 mt-2"
                            style={{ color: trendColor, fontSize: 12, fontFamily: "var(--font-mono)" }}>
                            {trendIcon}
                            <span>{trendValue}</span>
                        </div>
                    )}
                </div>

                {Icon && (
                    <div style={{
                        width: 38, height: 38,
                        borderRadius: 8,
                        background: "var(--bg-elevated)",
                        border: "1px solid var(--border)",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        color: c.main,
                    }}>
                        <Icon size={17} />
                    </div>
                )}
            </div>
        </div>
    );
}

export default DashboardCard;
