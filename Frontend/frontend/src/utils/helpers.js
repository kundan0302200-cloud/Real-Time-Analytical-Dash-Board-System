// Format large numbers: 21000 → 21K
export function formatNumber(n) {
    if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + "M";
    if (n >= 1_000) return (n / 1_000).toFixed(1) + "K";
    return n.toString();
}

// Format date to readable string
export function formatDate(dateStr) {
    return new Date(dateStr).toLocaleDateString("en-US", {
        year: "numeric", month: "short", day: "numeric"
    });
}

// Get role label from role int
export function getRoleLabel(role) {
    const roles = { 1: "User", 2: "Manager", 3: "Admin" };
    return roles[role] || "Unknown";
}

// Get role badge color
export function getRoleBadgeStyle(role) {
    const styles = {
        1: { bg: "rgba(211,211,255,0.55)", color: "#5b5bbf", border: "rgba(148,0,211,0.18)" },
        2: { bg: "rgba(216,191,216,0.42)", color: "#7a3f7a", border: "rgba(216,191,216,0.75)" },
        3: { bg: "rgba(237,128,233,0.14)", color: "#9400d3", border: "rgba(148,0,211,0.28)" },
    };
    return styles[role] || styles[1];
}

// Truncate long strings
export function truncate(str, len = 30) {
    return str?.length > len ? str.slice(0, len) + "…" : str;
}

// Debounce utility
export function debounce(fn, delay) {
    let timer;
    return (...args) => {
        clearTimeout(timer);
        timer = setTimeout(() => fn(...args), delay);
    };
}
