import { useEffect, useMemo, useState } from "react";
import {
    FiActivity,
    FiAlertTriangle,
    FiChevronDown,
    FiChevronLeft,
    FiChevronRight,
    FiChevronUp,
    FiDatabase,
    FiRefreshCw,
    FiSearch,
    FiSettings,
} from "react-icons/fi";
import API, { getApiErrorMessage } from "../api/axios";

const PER_PAGE = 8;

const pageMeta = {
    Analytics: {
        icon: FiActivity,
        color: "var(--accent)",
        summaries: [
            { label: "Avg CPU", value: rows => percent(avg(rows, "cpuUsage")) },
            { label: "Avg Memory", value: rows => percent(avg(rows, "memoryUsage")) },
            { label: "Requests", value: rows => sum(rows, "requestCount").toLocaleString() },
            { label: "Errors", value: rows => sum(rows, "errorCount").toLocaleString(), tone: "red" },
        ],
    },
    Logs: {
        icon: FiDatabase,
        color: "var(--purple)",
        summaries: [
            { label: "Total Logs", value: rows => rows.length },
            { label: "Errors", value: rows => rows.filter(row => levelOf(row.logLevel) === "ERROR").length, tone: "red" },
            { label: "Warnings", value: rows => rows.filter(row => levelOf(row.logLevel) === "WARN").length, tone: "yellow" },
            { label: "Services", value: rows => new Set(rows.map(row => row.serviceName).filter(Boolean)).size },
        ],
    },
    Alerts: {
        icon: FiAlertTriangle,
        color: "var(--yellow)",
        summaries: [
            { label: "Total Alerts", value: rows => rows.length },
            { label: "Critical", value: rows => rows.filter(row => levelOf(row.severity) === "CRITICAL").length, tone: "red" },
            { label: "High", value: rows => rows.filter(row => levelOf(row.severity) === "HIGH").length, tone: "yellow" },
            { label: "Latest", value: rows => formatShortDate(latestDate(rows, "createdAt")) },
        ],
    },
    "System Configuration": {
        icon: FiSettings,
        color: "var(--green)",
        summaries: [
            { label: "Settings", value: rows => rows.length },
            { label: "Thresholds", value: rows => rows.filter(row => String(row.configKey || "").includes("THRESHOLD")).length },
            { label: "Updated", value: rows => formatShortDate(latestDate(rows, "updatedAt")) },
            { label: "Active Keys", value: rows => new Set(rows.map(row => row.configKey).filter(Boolean)).size },
        ],
    },
};

function FeatureTablePage({ title, description, endpoint, dataKey, columns }) {
    const [rows, setRows] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [sortKey, setSortKey] = useState(columns[0]?.key || "id");
    const [sortDir, setSortDir] = useState("desc");
    const [page, setPage] = useState(1);

    const meta = pageMeta[title] || pageMeta.Analytics;
    const HeaderIcon = meta.icon;

    const fetchRows = async ({ silent = false } = {}) => {
        if (silent) setRefreshing(true);
        else setLoading(true);

        try {
            const response = await API.get(endpoint);

            if (response.data.code === 200) {
                setRows(response.data[dataKey] || []);
                setError("");
            } else {
                setRows([]);
                setError(response.data.message || `Failed to load ${title.toLowerCase()}.`);
            }
        } catch (err) {
            setRows([]);
            setError(getApiErrorMessage(err, `Failed to load ${title.toLowerCase()}.`));
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchRows();
    }, [dataKey, endpoint, title]);

    const visibleRows = useMemo(() => {
        const query = search.trim().toLowerCase();

        return rows
            .filter(row => {
                if (!query) return true;
                return columns.some(column =>
                    String(row[column.key] ?? "").toLowerCase().includes(query)
                );
            })
            .sort((a, b) => compareValues(a[sortKey], b[sortKey], sortDir));
    }, [columns, rows, search, sortDir, sortKey]);

    const totalPages = Math.max(1, Math.ceil(visibleRows.length / PER_PAGE));
    const paginatedRows = visibleRows.slice((page - 1) * PER_PAGE, page * PER_PAGE);

    useEffect(() => {
        setPage(1);
    }, [search, endpoint]);

    const handleSort = key => {
        if (sortKey === key) {
            setSortDir(current => current === "asc" ? "desc" : "asc");
        } else {
            setSortKey(key);
            setSortDir("asc");
        }
    };

    return (
        <div style={{ padding: "28px 32px", maxWidth: 1200 }}>
            <div className="flex items-start justify-between" style={{ gap: 20, marginBottom: 22, animation: "fadeUp 0.4s ease" }}>
                <div className="flex items-center gap-3">
                    <div style={{
                        alignItems: "center",
                        background: "var(--bg-surface)",
                        border: "1px solid var(--border)",
                        borderRadius: 8,
                        color: meta.color,
                        display: "flex",
                        height: 42,
                        justifyContent: "center",
                        width: 42,
                    }}>
                        <HeaderIcon size={18} />
                    </div>
                    <div>
                        <h1 style={{ fontSize: 24, fontWeight: 700, letterSpacing: "0", marginBottom: 4 }}>
                            {title}
                        </h1>
                        <p style={{ color: "var(--text-secondary)", fontSize: 13, fontFamily: "var(--font-mono)" }}>
                            {description}
                        </p>
                    </div>
                </div>

                <button type="button" onClick={() => fetchRows({ silent: true })} disabled={refreshing} style={refreshButtonStyle}>
                    <FiRefreshCw size={14} style={{ animation: refreshing ? "spin 1s linear infinite" : "none" }} />
                    Refresh
                </button>
            </div>

            {error && <Message message={error} />}

            <div style={{
                display: "grid",
                gap: 12,
                gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
                marginBottom: 16,
            }}>
                {meta.summaries.map(item => (
                    <SummaryCard key={item.label} label={item.label} value={item.value(rows)} tone={item.tone} />
                ))}
            </div>

            <div style={{
                background: "var(--bg-surface)",
                border: "1px solid var(--border)",
                borderRadius: 8,
                overflow: "hidden",
            }}>
                <div className="flex items-center justify-between" style={{
                    borderBottom: "1px solid var(--border)",
                    gap: 14,
                    padding: "14px 16px",
                }}>
                    <div>
                        <h2 style={{ fontSize: 15, fontWeight: 700, letterSpacing: "0" }}>
                            Records
                        </h2>
                        <p style={{ color: "var(--text-muted)", fontFamily: "var(--font-mono)", fontSize: 11, marginTop: 2 }}>
                            {visibleRows.length} of {rows.length} rows
                        </p>
                    </div>

                    <div className="flex items-center gap-2" style={searchStyle}>
                        <FiSearch size={13} style={{ color: "var(--text-muted)", flexShrink: 0 }} />
                        <input
                            placeholder={`Search ${title.toLowerCase()}...`}
                            value={search}
                            onChange={event => setSearch(event.target.value)}
                            style={searchInputStyle}
                        />
                    </div>
                </div>

                <div style={{ overflowX: "auto" }}>
                    <table style={{ width: "100%", borderCollapse: "collapse", tableLayout: "auto" }}>
                        <thead>
                            <tr>
                                {columns.map(column => (
                                    <th key={column.key} style={thStyle} onClick={() => handleSort(column.key)}>
                                        <span className="flex items-center gap-1">
                                            {column.label}
                                            <SortIcon active={sortKey === column.key} dir={sortDir} />
                                        </span>
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                Array.from({ length: 5 }).map((_, rowIndex) => (
                                    <tr key={rowIndex}>
                                        {columns.map((column, columnIndex) => (
                                            <td key={column.key} style={tdStyle}>
                                                <div className="skeleton" style={{ height: 14, width: columnIndex === 0 ? 42 : 110 }} />
                                            </td>
                                        ))}
                                    </tr>
                                ))
                            ) : paginatedRows.length === 0 ? (
                                <tr>
                                    <td colSpan={columns.length} style={{ ...tdStyle, textAlign: "center", padding: 36, color: "var(--text-muted)" }}>
                                        No records found.
                                    </td>
                                </tr>
                            ) : paginatedRows.map(row => (
                                <tr
                                    key={row.id}
                                    style={{ transition: "background 0.12s ease" }}
                                    onMouseEnter={event => event.currentTarget.style.background = "var(--bg-hover)"}
                                    onMouseLeave={event => event.currentTarget.style.background = "transparent"}
                                >
                                    {columns.map(column => (
                                        <td key={column.key} style={cellStyle(column.key)}>
                                            <CellValue value={row[column.key]} columnKey={column.key} title={title} />
                                        </td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {!loading && totalPages > 1 && (
                    <div className="flex items-center justify-between" style={{
                        borderTop: "1px solid var(--border)",
                        padding: "12px 16px",
                    }}>
                        <span style={{ color: "var(--text-muted)", fontFamily: "var(--font-mono)", fontSize: 12 }}>
                            Page {page} of {totalPages}
                        </span>
                        <div className="flex items-center gap-1">
                            <PageButton disabled={page === 1} onClick={() => setPage(current => Math.max(1, current - 1))}>
                                <FiChevronLeft size={14} />
                            </PageButton>
                            <PageButton disabled={page === totalPages} onClick={() => setPage(current => Math.min(totalPages, current + 1))}>
                                <FiChevronRight size={14} />
                            </PageButton>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

function SummaryCard({ label, value, tone }) {
    const color = tone === "red" ? "var(--red)" : tone === "yellow" ? "var(--yellow)" : "var(--text-primary)";

    return (
        <div style={{
            background: "var(--bg-surface)",
            border: "1px solid var(--border)",
            borderRadius: 8,
            padding: "14px 16px",
        }}>
            <p style={{
                color: "var(--text-muted)",
                fontFamily: "var(--font-mono)",
                fontSize: 10,
                letterSpacing: "0.04em",
                marginBottom: 8,
                textTransform: "uppercase",
            }}>
                {label}
            </p>
            <p style={{ color, fontSize: 22, fontWeight: 800, letterSpacing: "0" }}>
                {value}
            </p>
        </div>
    );
}

function CellValue({ value, columnKey, title }) {
    if (columnKey === "id") {
        return <span style={{ color: "var(--text-muted)", fontFamily: "var(--font-mono)" }}>#{String(value ?? "-").padStart(3, "0")}</span>;
    }

    if (["cpuUsage", "memoryUsage"].includes(columnKey)) {
        return <MetricBar value={Number(value || 0)} />;
    }

    if (["severity", "logLevel"].includes(columnKey)) {
        return <Badge label={String(value || "UNKNOWN")} />;
    }

    if (["timestamp", "createdAt", "updatedAt"].includes(columnKey)) {
        return formatDateTime(value);
    }

    if (columnKey === "message" || columnKey === "description") {
        return <span style={{ display: "block", maxWidth: title === "Logs" ? 420 : 360, whiteSpace: "normal" }}>{formatValue(value)}</span>;
    }

    if (typeof value === "number") {
        return value.toLocaleString();
    }

    return formatValue(value);
}

function MetricBar({ value }) {
    const capped = Math.max(0, Math.min(100, value));
    const color = capped >= 80 ? "var(--red)" : capped >= 65 ? "var(--yellow)" : "var(--green)";

    return (
        <div style={{ minWidth: 120 }}>
            <div className="flex items-center justify-between" style={{ gap: 10, marginBottom: 6 }}>
                <span style={{ color, fontFamily: "var(--font-mono)", fontSize: 12, fontWeight: 700 }}>
                    {value.toFixed(1)}%
                </span>
            </div>
            <div style={{ background: "var(--bg-elevated)", borderRadius: 999, height: 6, overflow: "hidden" }}>
                <div style={{ background: color, borderRadius: 999, height: "100%", width: `${capped}%` }} />
            </div>
        </div>
    );
}

function Badge({ label }) {
    const normalized = levelOf(label);
    const styles = {
        CRITICAL: { bg: "rgba(220,38,38,0.08)", border: "rgba(220,38,38,0.24)", color: "var(--red)" },
        ERROR: { bg: "rgba(220,38,38,0.08)", border: "rgba(220,38,38,0.24)", color: "var(--red)" },
        HIGH: { bg: "rgba(180,83,9,0.08)", border: "rgba(180,83,9,0.24)", color: "var(--yellow)" },
        WARN: { bg: "rgba(180,83,9,0.08)", border: "rgba(180,83,9,0.24)", color: "var(--yellow)" },
        MEDIUM: { bg: "rgba(211,211,255,0.5)", border: "rgba(148,0,211,0.2)", color: "var(--accent)" },
        LOW: { bg: "rgba(4,120,87,0.08)", border: "rgba(4,120,87,0.24)", color: "var(--green)" },
        INFO: { bg: "rgba(211,211,255,0.5)", border: "rgba(148,0,211,0.2)", color: "var(--accent)" },
    };
    const style = styles[normalized] || { bg: "var(--bg-elevated)", border: "var(--border)", color: "var(--text-secondary)" };

    return (
        <span style={{
            background: style.bg,
            border: `1px solid ${style.border}`,
            borderRadius: 999,
            color: style.color,
            display: "inline-flex",
            fontFamily: "var(--font-mono)",
            fontSize: 11,
            fontWeight: 700,
            padding: "4px 9px",
        }}>
            {normalized}
        </span>
    );
}

function SortIcon({ active, dir }) {
    if (!active) return <FiChevronDown size={10} style={{ opacity: 0.28 }} />;
    return dir === "asc"
        ? <FiChevronUp size={10} style={{ color: "var(--accent)" }} />
        : <FiChevronDown size={10} style={{ color: "var(--accent)" }} />;
}

function PageButton({ children, disabled, onClick }) {
    return (
        <button type="button" disabled={disabled} onClick={onClick} style={{
            alignItems: "center",
            background: disabled ? "var(--bg-elevated)" : "transparent",
            border: "1px solid var(--border)",
            borderRadius: 6,
            color: disabled ? "var(--text-muted)" : "var(--text-secondary)",
            cursor: disabled ? "not-allowed" : "pointer",
            display: "flex",
            height: 30,
            justifyContent: "center",
            width: 30,
        }}>
            {children}
        </button>
    );
}

function Message({ message }) {
    return (
        <div style={{
            background: "rgba(220,38,38,0.06)",
            border: "1px solid rgba(220,38,38,0.18)",
            borderRadius: 8,
            color: "var(--red)",
            fontSize: 13,
            marginBottom: 16,
            padding: "10px 14px",
        }}>
            {message}
        </div>
    );
}

const thStyle = {
    borderBottom: "1px solid var(--border)",
    color: "var(--text-muted)",
    cursor: "pointer",
    fontFamily: "var(--font-mono)",
    fontSize: 10,
    fontWeight: 600,
    letterSpacing: "0.08em",
    padding: "11px 16px",
    textAlign: "left",
    textTransform: "uppercase",
    userSelect: "none",
    whiteSpace: "nowrap",
};

const tdStyle = {
    borderBottom: "1px solid var(--border)",
    color: "var(--text-secondary)",
    fontFamily: "var(--font-display)",
    fontSize: 13,
    padding: "13px 16px",
    verticalAlign: "middle",
    whiteSpace: "nowrap",
};

const refreshButtonStyle = {
    alignItems: "center",
    background: "var(--bg-surface)",
    border: "1px solid var(--border)",
    borderRadius: 6,
    color: "var(--text-secondary)",
    cursor: "pointer",
    display: "flex",
    fontFamily: "var(--font-display)",
    fontSize: 13,
    fontWeight: 700,
    gap: 8,
    minHeight: 36,
    padding: "0 12px",
};

const searchStyle = {
    background: "var(--bg-elevated)",
    border: "1px solid var(--border)",
    borderRadius: 8,
    maxWidth: 300,
    padding: "8px 11px",
    width: "100%",
};

const searchInputStyle = {
    background: "transparent",
    border: "none",
    color: "var(--text-primary)",
    fontFamily: "var(--font-display)",
    fontSize: 13,
    outline: "none",
    width: "100%",
};

function cellStyle(columnKey) {
    if (columnKey === "message" || columnKey === "description") {
        return { ...tdStyle, whiteSpace: "normal" };
    }

    return tdStyle;
}

function compareValues(a, b, dir) {
    const dateA = Date.parse(a);
    const dateB = Date.parse(b);
    const left = Number.isNaN(dateA) ? a ?? "" : dateA;
    const right = Number.isNaN(dateB) ? b ?? "" : dateB;

    if (typeof left === "number" && typeof right === "number") {
        return dir === "asc" ? left - right : right - left;
    }

    return dir === "asc"
        ? String(left).localeCompare(String(right))
        : String(right).localeCompare(String(left));
}

function formatValue(value) {
    if (value === null || value === undefined || value === "") return "-";
    if (typeof value === "number") return Number.isInteger(value) ? value : value.toFixed(2);
    return String(value);
}

function formatDateTime(value) {
    if (!value) return "-";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return String(value);

    return date.toLocaleString([], {
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        month: "short",
    });
}

function formatShortDate(value) {
    if (!value) return "-";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "-";

    return date.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
    });
}

function latestDate(rows, key) {
    return rows
        .map(row => row[key])
        .filter(Boolean)
        .sort((a, b) => Date.parse(b) - Date.parse(a))[0];
}

function avg(rows, key) {
    if (!rows.length) return 0;
    return sum(rows, key) / rows.length;
}

function sum(rows, key) {
    return rows.reduce((total, row) => total + Number(row[key] || 0), 0);
}

function percent(value) {
    return `${Number(value || 0).toFixed(1)}%`;
}

function levelOf(value) {
    return String(value || "UNKNOWN").trim().toUpperCase();
}

export default FeatureTablePage;
