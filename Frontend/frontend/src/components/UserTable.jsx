import { useState, useMemo } from "react";

import {
    FiSearch,
    FiChevronUp,
    FiChevronDown,
    FiChevronLeft,
    FiChevronRight,
    FiEdit2,
    FiTrash2,
} from "react-icons/fi";

import {
    getRoleLabel,
    getRoleBadgeStyle,
} from "../utils/helpers";

function UserTable({
    users = [],
    loading = false,
    onEdit,
    onDelete,
}) {

    const [search, setSearch] = useState("");
    const [sortKey, setSortKey] = useState("id");
    const [sortDir, setSortDir] = useState("asc");
    const [page, setPage] = useState(1);

    const PER_PAGE = 8;

    const handleSort = (key) => {

        if (sortKey === key) {

            setSortDir((d) =>
                d === "asc" ? "desc" : "asc"
            );

        } else {

            setSortKey(key);
            setSortDir("asc");
        }
    };

    const filtered = useMemo(() => {

        return users
            .filter(
                (u) =>
                    u.fullname
                        ?.toLowerCase()
                        .includes(search.toLowerCase()) ||

                    u.email
                        ?.toLowerCase()
                        .includes(search.toLowerCase())
            )
            .sort((a, b) => {

                const av = a[sortKey] ?? "";
                const bv = b[sortKey] ?? "";

                return sortDir === "asc"
                    ? String(av).localeCompare(String(bv))
                    : String(bv).localeCompare(String(av));
            });

    }, [users, search, sortKey, sortDir]);

    const totalPages = Math.ceil(
        filtered.length / PER_PAGE
    );

    const paginated = filtered.slice(
        (page - 1) * PER_PAGE,
        page * PER_PAGE
    );

    const SortIcon = ({ col }) => {

        if (sortKey !== col) {
            return (
                <FiChevronDown
                    size={10}
                    style={{ opacity: 0.3 }}
                />
            );
        }

        return sortDir === "asc" ? (
            <FiChevronUp
                size={10}
                style={{ color: "var(--accent)" }}
            />
        ) : (
            <FiChevronDown
                size={10}
                style={{ color: "var(--accent)" }}
            />
        );
    };

    const thStyle = {
        padding: "10px 16px",
        textAlign: "left",
        fontFamily: "var(--font-mono)",
        fontSize: 10,
        fontWeight: 500,
        color: "var(--text-muted)",
        textTransform: "uppercase",
        letterSpacing: "0.1em",
        cursor: "pointer",
        userSelect: "none",
        whiteSpace: "nowrap",
        borderBottom: "1px solid var(--border)",
    };

    const tdStyle = {
        padding: "12px 16px",
        fontFamily: "var(--font-display)",
        fontSize: 13,
        color: "var(--text-secondary)",
        borderBottom: "1px solid var(--border)",
    };

    return (
        <div
            style={{
                background: "var(--bg-surface)",
                border: "1px solid var(--border)",
                borderRadius: 8,
                overflow: "hidden",
            }}
        >

            {/* HEADER */}
            <div
                className="flex items-center justify-between"
                style={{
                    padding: "16px 20px",
                    borderBottom:
                        "1px solid var(--border)",
                }}
            >

                <h3
                    style={{
                        fontWeight: 700,
                        fontSize: 15,
                    }}
                >
                    All Users
                </h3>

                <div
                    className="flex items-center gap-2"
                    style={{
                        background:
                            "var(--bg-elevated)",
                        border:
                            "1px solid var(--border)",
                        borderRadius: 8,
                        padding: "6px 12px",
                        width: 200,
                    }}
                >

                    <FiSearch
                        size={12}
                        style={{
                            color:
                                "var(--text-muted)",
                        }}
                    />

                    <input
                        placeholder="Search users..."
                        value={search}
                        onChange={(e) => {
                            setSearch(e.target.value);
                            setPage(1);
                        }}
                        style={{
                            background:
                                "transparent",
                            border: "none",
                            outline: "none",
                            width: "100%",
                        }}
                    />
                </div>
            </div>

            {/* TABLE */}
            <div style={{ overflowX: "auto" }}>

                <table
                    style={{
                        width: "100%",
                        borderCollapse: "collapse",
                    }}
                >

                    <thead>
                        <tr>

                            {[
                                ["id", "#"],
                                ["fullname", "Name"],
                                ["email", "Email"],
                                ["phone", "Phone"],
                                ["role", "Role"],
                            ].map(([key, label]) => (
                                <th
                                    key={key}
                                    style={thStyle}
                                    onClick={() =>
                                        handleSort(key)
                                    }
                                >
                                    <span
                                        className="flex items-center gap-1"
                                    >
                                        {label}
                                        <SortIcon col={key} />
                                    </span>
                                </th>
                            ))}

                            {/* ACTIONS */}
                            <th style={thStyle}>
                                Actions
                            </th>

                        </tr>
                    </thead>

                    <tbody>

                        {loading ? (

                            <tr>
                                <td
                                    colSpan={6}
                                    style={{
                                        ...tdStyle,
                                        textAlign:
                                            "center",
                                    }}
                                >
                                    Loading...
                                </td>
                            </tr>

                        ) : paginated.length === 0 ? (

                            <tr>
                                <td
                                    colSpan={6}
                                    style={{
                                        ...tdStyle,
                                        textAlign:
                                            "center",
                                    }}
                                >
                                    No users found.
                                </td>
                            </tr>

                        ) : (

                            paginated.map((u) => {

                                const badge =
                                    getRoleBadgeStyle(
                                        u.role
                                    );

                                return (
                                    <tr
                                        key={u.id}
                                    >

                                        <td
                                            style={
                                                tdStyle
                                            }
                                        >
                                            #{u.id}
                                        </td>

                                        <td
                                            style={{
                                                ...tdStyle,
                                                fontWeight: 600,
                                                color:
                                                    "var(--text-primary)",
                                            }}
                                        >
                                            {u.fullname}
                                        </td>

                                        <td
                                            style={
                                                tdStyle
                                            }
                                        >
                                            {u.email}
                                        </td>

                                        <td
                                            style={
                                                tdStyle
                                            }
                                        >
                                            {u.phone}
                                        </td>

                                        <td
                                            style={
                                                tdStyle
                                            }
                                        >
                                            <span
                                                style={{
                                                    background:
                                                        badge.bg,
                                                    color:
                                                        badge.color,
                                                    border:
                                                        `1px solid ${badge.border}`,
                                                    padding:
                                                        "3px 10px",
                                                    borderRadius: 20,
                                                    fontSize: 11,
                                                }}
                                            >
                                                {getRoleLabel(
                                                    u.role
                                                )}
                                            </span>
                                        </td>

                                        {/* ACTION BUTTONS */}
                                        <td
                                            style={
                                                tdStyle
                                            }
                                        >

                                            <div
                                                style={{
                                                    display:
                                                        "flex",
                                                    gap: 8,
                                                }}
                                            >

                                                {/* EDIT */}
                                                <button
                                                    onClick={() =>
                                                        onEdit(
                                                            u
                                                        )
                                                    }
                                                    style={{
                                                        background:
                                                            "var(--accent)",
                                                        border:
                                                            "none",
                                                        color:
                                                            "white",
                                                        padding:
                                                            "7px 10px",
                                                        borderRadius: 6,
                                                        cursor:
                                                            "pointer",
                                                        display:
                                                            "flex",
                                                        alignItems:
                                                            "center",
                                                        gap: 5,
                                                    }}
                                                >
                                                    <FiEdit2 size={12} />
                                                    Edit
                                                </button>

                                                {/* DELETE */}
                                                <button
                                                    onClick={() =>
                                                        onDelete(
                                                            u.id
                                                        )
                                                    }
                                                    style={{
                                                        background:
                                                            "#dc2626",
                                                        border:
                                                            "none",
                                                        color:
                                                            "white",
                                                        padding:
                                                            "7px 10px",
                                                        borderRadius: 6,
                                                        cursor:
                                                            "pointer",
                                                        display:
                                                            "flex",
                                                        alignItems:
                                                            "center",
                                                        gap: 5,
                                                    }}
                                                >
                                                    <FiTrash2 size={12} />
                                                    Delete
                                                </button>

                                            </div>

                                        </td>

                                    </tr>
                                );
                            })
                        )}

                    </tbody>
                </table>
            </div>

            {/* PAGINATION */}
            {totalPages > 1 && (
                <div
                    className="flex items-center justify-between"
                    style={{
                        padding: "12px 20px",
                        borderTop:
                            "1px solid var(--border)",
                    }}
                >

                    <span
                        style={{
                            fontSize: 12,
                        }}
                    >
                        {filtered.length} users —
                        page {page} of {totalPages}
                    </span>

                    <div
                        className="flex items-center gap-1"
                    >

                        <PaginationBtn
                            onClick={() =>
                                setPage((p) =>
                                    Math.max(1, p - 1)
                                )
                            }
                            disabled={page === 1}
                        >
                            <FiChevronLeft size={14} />
                        </PaginationBtn>

                        {Array.from(
                            { length: totalPages },
                            (_, i) => i + 1
                        ).map((p) => (
                            <PaginationBtn
                                key={p}
                                onClick={() =>
                                    setPage(p)
                                }
                                active={page === p}
                            >
                                {p}
                            </PaginationBtn>
                        ))}

                        <PaginationBtn
                            onClick={() =>
                                setPage((p) =>
                                    Math.min(
                                        totalPages,
                                        p + 1
                                    )
                                )
                            }
                            disabled={
                                page === totalPages
                            }
                        >
                            <FiChevronRight size={14} />
                        </PaginationBtn>

                    </div>
                </div>
            )}
        </div>
    );
}

function PaginationBtn({
    children,
    onClick,
    disabled,
    active,
}) {

    return (
        <button
            onClick={onClick}
            disabled={disabled}
            style={{
                width: 30,
                height: 30,
                borderRadius: 6,
                border: active
                    ? "1px solid var(--accent)"
                    : "1px solid var(--border)",
                background: active
                    ? "var(--accent-glow)"
                    : "transparent",
                cursor: disabled
                    ? "not-allowed"
                    : "pointer",
            }}
        >
            {children}
        </button>
    );
}

export default UserTable;
