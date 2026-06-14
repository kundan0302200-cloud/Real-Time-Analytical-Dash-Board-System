function Loader({ size = "md", text = "" }) {
    const sizes = {
        sm: { ring: "w-5 h-5 border-2", wrap: "gap-2 text-xs" },
        md: { ring: "w-8 h-8 border-2", wrap: "gap-3 text-sm" },
        lg: { ring: "w-12 h-12 border-3", wrap: "gap-4 text-base" },
    };
    const s = sizes[size] || sizes.md;

    return (
        <div className={`flex flex-col items-center justify-center ${s.wrap}`}
            style={{ color: "var(--text-secondary)" }}>
            <div
                className={`${s.ring} rounded-full`}
                style={{
                    borderColor: "var(--border-bright)",
                    borderTopColor: "var(--accent)",
                    animation: "spin 0.7s linear infinite"
                }}
            />
            {text && <span style={{ fontFamily: "var(--font-mono)", letterSpacing: "0.05em" }}>{text}</span>}
        </div>
    );
}

export function PageLoader() {
    return (
        <div className="min-h-screen flex items-center justify-center"
            style={{ background: "var(--bg-base)" }}>
            <Loader size="lg" text="Loading..." />
        </div>
    );
}

export default Loader;
