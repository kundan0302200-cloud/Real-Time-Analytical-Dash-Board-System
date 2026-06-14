import { useEffect, useMemo, useState } from "react";
import {
    FiAlertCircle,
    FiCalendar,
    FiCheckCircle,
    FiEdit2,
    FiPlus,
    FiSave,
    FiSearch,
    FiTrash2,
    FiUser,
    FiX,
} from "react-icons/fi";

import API, { getApiErrorMessage } from "../api/axios";
import { useAuth } from "../context/AuthContext";

const emptyForm = {
    title: "",
    description: "",
    assignedto: "",
    priority: "2",
    deadline: "",
    status: "1",
};

const priorityLabels = {
    1: "Low",
    2: "Medium",
    3: "High",
};

const statusLabels = {
    1: "Open",
    2: "In progress",
    3: "Done",
};

function Tasks() {
    const { isAdmin } = useAuth();
    const canManageTasks = isAdmin();

    const [tasks, setTasks] = useState([]);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [formError, setFormError] = useState("");
    const [success, setSuccess] = useState("");
    const [editingTask, setEditingTask] = useState(null);
    const [formData, setFormData] = useState(emptyForm);
    const [search, setSearch] = useState("");
    const [useVectorSearch, setUseVectorSearch] = useState(false);
    const [vectorSearchResults, setVectorSearchResults] = useState([]);
    const [vectorSearching, setVectorSearching] = useState(false);

    const fetchTasks = async () => {
        setLoading(true);

        try {
            const response = await API.get("/tasks/getalltasks/1/100");

            if (response.data.code === 200) {
                setTasks(response.data.tasks || []);
                setError("");
            } else {
                setTasks([]);
                setError(response.data.message || "Failed to load tasks.");
            }
        } catch (err) {
            setTasks([]);
            setError(getApiErrorMessage(err, "Failed to load tasks."));
        } finally {
            setLoading(false);
        }
    };

    const fetchUsers = async () => {
        if (!canManageTasks) return;

        try {
            const response = await API.get("/auth/getallusers/1/100");
            if (response.data.code === 200) {
                setUsers(response.data.users || []);
            }
        } catch {
            setUsers([]);
        }
    };

    useEffect(() => {
        fetchTasks();
        fetchUsers();
    }, [canManageTasks]);

    const userById = useMemo(() => {
        return users.reduce((lookup, user) => {
            lookup[user.id] = user;
            return lookup;
        }, {});
    }, [users]);

    const filteredTasks = useMemo(() => {
        const key = search.trim().toLowerCase();
        if (!key) return tasks;

        return tasks.filter((task) => {
            const assignee = userById[task.assignedto]?.fullname || "";
            return [task.title, task.description, assignee]
                .some((value) => value?.toLowerCase().includes(key));
        });
    }, [search, tasks, userById]);

    const handleChange = (event) => {
        setFormError("");
        setSuccess("");
        setFormData({
            ...formData,
            [event.target.name]: event.target.value,
        });
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (!canManageTasks) return;

        if (!formData.title.trim() || !formData.description.trim() || !formData.assignedto || !formData.deadline) {
            setFormError("Please complete title, description, assignee, and deadline.");
            return;
        }

        setSaving(true);

        try {
            const payload = {
                title: formData.title.trim(),
                description: formData.description.trim(),
                assignedto: Number(formData.assignedto),
                priority: Number(formData.priority),
                deadline: formData.deadline,
                status: Number(formData.status),
            };

            const response = editingTask
                ? await API.put(`/tasks/updatetask/${editingTask._id}`, payload)
                : await API.post("/tasks/createtask", payload);

            if (response.data.code === 200) {
                setSuccess(editingTask ? "Task updated successfully." : "Task created successfully.");
                setEditingTask(null);
                setFormData(emptyForm);
                await fetchTasks();
            } else {
                setFormError(response.data.message || "Task operation failed.");
            }
        } catch (err) {
            setFormError(getApiErrorMessage(err, "Task operation failed."));
        } finally {
            setSaving(false);
        }
    };

    const handleEdit = (task) => {
        setEditingTask(task);
        setFormData({
            title: task.title || "",
            description: task.description || "",
            assignedto: String(task.assignedto || ""),
            priority: String(task.priority || 2),
            deadline: task.deadline || "",
            status: String(task.status || 1),
        });
        setFormError("");
        setSuccess("");
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const handleDelete = async (taskId) => {
        if (!window.confirm("Delete this task?")) return;

        try {
            const response = await API.delete(`/tasks/deletetask/${taskId}`);
            if (response.data.code === 200) {
                setSuccess("Task deleted successfully.");
                await fetchTasks();
            } else {
                setError(response.data.message || "Delete failed.");
            }
        } catch (err) {
            setError(getApiErrorMessage(err, "Delete failed."));
        }
    };

    const cancelEdit = () => {
        setEditingTask(null);
        setFormData(emptyForm);
        setFormError("");
        setSuccess("");
    };

    const handleVectorSearch = async (query) => {
        if (!query.trim()) {
            setVectorSearchResults([]);
            return;
        }

        setVectorSearching(true);
        try {
            const encodedQuery = encodeURIComponent(query.trim());
            const response = await API.get(`/tasks/vectorsearch/${encodedQuery}`);

            if (response.data.code === 200) {
                setVectorSearchResults(response.data.tasks || []);
            } else {
                setError(response.data.message || "Vector search failed.");
                setVectorSearchResults([]);
            }
        } catch (err) {
            setError(getApiErrorMessage(err, "Vector search failed."));
            setVectorSearchResults([]);
        } finally {
            setVectorSearching(false);
        }
    };

    return (
        <div style={{ padding: "28px 32px", maxWidth: 1240 }}>
            <div style={{ marginBottom: 24 }}>
                <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 4 }}>
                    {canManageTasks ? "Task Manager" : "My Tasks"}
                </h1>
                <p style={{ color: "var(--text-secondary)", fontSize: 13 }}>
                    {canManageTasks ? "Create, assign, update, and monitor team tasks." : "View tasks assigned to you."}
                </p>
            </div>

            {error && <Message icon={FiAlertCircle} message={error} color="var(--red)" />}

            <div className="flex gap-4 mb-6" style={{ flexWrap: "wrap" }}>
                <Stat label="Total" value={tasks.length} />
                <Stat label="Open" value={tasks.filter((task) => Number(task.status) === 1).length} />
                <Stat label="In Progress" value={tasks.filter((task) => Number(task.status) === 2).length} />
                <Stat label="Done" value={tasks.filter((task) => Number(task.status) === 3).length} />
            </div>

            {canManageTasks && (
                <form onSubmit={handleSubmit} style={panelStyle}>
                    <div className="flex items-center justify-between" style={{ gap: 16, marginBottom: 16 }}>
                        <div>
                            <h2 style={{ fontSize: 16, fontWeight: 700 }}>
                                {editingTask ? "Edit Task" : "Create Task"}
                            </h2>
                            <p style={{ color: "var(--text-secondary)", fontSize: 12 }}>
                                Assign work to any registered user.
                            </p>
                        </div>

                        <div style={{ display: "flex", gap: 8 }}>
                            {editingTask && (
                                <button type="button" onClick={cancelEdit} style={secondaryButtonStyle}>
                                    <FiX size={15} />
                                    Cancel
                                </button>
                            )}

                            <button type="submit" disabled={saving} style={submitStyle(saving)}>
                                {editingTask ? <FiSave size={15} /> : <FiPlus size={15} />}
                                {saving ? "Saving..." : editingTask ? "Update Task" : "Create Task"}
                            </button>
                        </div>
                    </div>

                    {formError && <Message icon={FiAlertCircle} message={formError} color="var(--red)" compact />}
                    {success && <Message icon={FiCheckCircle} message={success} color="var(--green)" compact />}

                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: 12 }}>
                        <InputField label="Title" name="title" value={formData.title} onChange={handleChange} />
                        <SelectField label="Assign to" name="assignedto" value={formData.assignedto} onChange={handleChange}>
                            <option value="">Select user</option>
                            {users.map((user) => (
                                <option key={user.id} value={user.id}>
                                    {user.fullname} ({user.email})
                                </option>
                            ))}
                        </SelectField>
                        <SelectField label="Priority" name="priority" value={formData.priority} onChange={handleChange}>
                            <option value="1">Low</option>
                            <option value="2">Medium</option>
                            <option value="3">High</option>
                        </SelectField>
                        <SelectField label="Status" name="status" value={formData.status} onChange={handleChange}>
                            <option value="1">Open</option>
                            <option value="2">In progress</option>
                            <option value="3">Done</option>
                        </SelectField>
                        <InputField label="Deadline" type="date" name="deadline" value={formData.deadline} onChange={handleChange} />
                    </div>

                    <label style={{ display: "block", marginTop: 12 }}>
                        <span style={labelStyle}>Description</span>
                        <textarea
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            rows={4}
                            style={{ ...fieldWrapStyle, ...fieldStyle, resize: "vertical", width: "100%" }}
                        />
                    </label>
                </form>
            )}

            {!canManageTasks && success && <Message icon={FiCheckCircle} message={success} color="var(--green)" />}

            <section style={panelStyle}>
                <div className="flex items-center justify-between" style={{ gap: 16, marginBottom: 16 }}>
                    <h2 style={{ fontSize: 16, fontWeight: 700 }}>
                        {canManageTasks ? "All Tasks" : "Assigned Tasks"}
                    </h2>

                    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                        <div className="flex items-center gap-2" style={searchStyle}>
                            <FiSearch size={13} style={{ color: "var(--text-muted)" }} />
                            <input
                                placeholder={useVectorSearch ? "Search by meaning..." : "Search tasks..."}
                                value={search}
                                onChange={(event) => {
                                    const value = event.target.value;
                                    setSearch(value);
                                    if (useVectorSearch) {
                                        handleVectorSearch(value);
                                    }
                                }}
                                style={{ ...fieldStyle, fontSize: 13 }}
                            />
                        </div>

                        <button
                            onClick={() => {
                                setUseVectorSearch(!useVectorSearch);
                                setSearch("");
                                setVectorSearchResults([]);
                            }}
                            title={useVectorSearch ? "Switch to basic search" : "Switch to AI-powered vector search"}
                            style={{
                                background: useVectorSearch ? "var(--accent)" : "var(--bg-elevated)",
                                border: `1px solid ${useVectorSearch ? "var(--accent)" : "var(--border)"}`,
                                borderRadius: 6,
                                color: useVectorSearch ? "white" : "var(--text-secondary)",
                                padding: "8px 14px",
                                fontSize: 12,
                                fontWeight: 600,
                                cursor: "pointer",
                                transition: "all 0.2s",
                                whiteSpace: "nowrap",
                            }}
                            onMouseEnter={(e) => {
                                if (!useVectorSearch) {
                                    e.currentTarget.style.background = "var(--bg-hover)";
                                }
                            }}
                            onMouseLeave={(e) => {
                                if (!useVectorSearch) {
                                    e.currentTarget.style.background = "var(--bg-elevated)";
                                }
                            }}
                        >
                            {useVectorSearch ? "🧠 AI Search" : "Basic Search"}
                        </button>
                    </div>
                </div>

                <div style={{ overflowX: "auto" }}>
                    <table style={{ width: "100%", borderCollapse: "collapse" }}>
                        <thead>
                            <tr>
                                {["Task", "Assignee", "Priority", "Status", "Deadline", ...(useVectorSearch ? ["Relevance"] : []), "Actions"].map((label) => (
                                    <th key={label} style={thStyle}>{label}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {vectorSearching && useVectorSearch ? (
                                <tr>
                                    <td colSpan={useVectorSearch ? 7 : 6} style={{ ...tdStyle, textAlign: "center" }}>Searching...</td>
                                </tr>
                            ) : loading && !useVectorSearch ? (
                                <tr>
                                    <td colSpan={6} style={{ ...tdStyle, textAlign: "center" }}>Loading...</td>
                                </tr>
                            ) : (useVectorSearch ? vectorSearchResults : filteredTasks).length === 0 ? (
                                <tr>
                                    <td colSpan={useVectorSearch ? 7 : 6} style={{ ...tdStyle, textAlign: "center" }}>
                                        {useVectorSearch ? "No matching results found." : "No tasks found."}
                                    </td>
                                </tr>
                            ) : (
                                (useVectorSearch ? vectorSearchResults : filteredTasks).map((task) => (
                                    <tr key={task._id}>
                                        <td style={{ ...tdStyle, minWidth: 260 }}>
                                            <div style={{ fontWeight: 700, color: "var(--text-primary)" }}>{task.title}</div>
                                            <div style={{ fontSize: 12, marginTop: 4 }}>{task.description}</div>
                                        </td>
                                        <td style={tdStyle}>
                                            <span className="flex items-center gap-2">
                                                <FiUser size={13} />
                                                {userById[task.assignedto]?.fullname || `User #${task.assignedto}`}
                                            </span>
                                        </td>
                                        <td style={tdStyle}>
                                            <Badge tone={Number(task.priority) === 3 ? "danger" : Number(task.priority) === 2 ? "warning" : "neutral"}>
                                                {priorityLabels[task.priority] || "Medium"}
                                            </Badge>
                                        </td>
                                        <td style={tdStyle}>
                                            <Badge tone={Number(task.status) === 3 ? "success" : Number(task.status) === 2 ? "warning" : "neutral"}>
                                                {statusLabels[task.status] || "Open"}
                                            </Badge>
                                        </td>
                                        <td style={tdStyle}>
                                            <span className="flex items-center gap-2">
                                                <FiCalendar size={13} />
                                                {task.deadline}
                                            </span>
                                        </td>
                                        {useVectorSearch && (
                                            <td style={tdStyle}>
                                                <RelevanceBar similarity={task.similarity} />
                                            </td>
                                        )}
                                        <td style={tdStyle}>
                                            {canManageTasks ? (
                                                <div style={{ display: "flex", gap: 8 }}>
                                                    <button onClick={() => handleEdit(task)} style={iconButtonStyle("var(--accent)")}>
                                                        <FiEdit2 size={13} />
                                                        Edit
                                                    </button>
                                                    <button onClick={() => handleDelete(task._id)} style={iconButtonStyle("var(--red)")}>
                                                        <FiTrash2 size={13} />
                                                        Delete
                                                    </button>
                                                </div>
                                            ) : (
                                                <span style={{ color: "var(--text-muted)", fontSize: 12 }}>View only</span>
                                            )}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </section>
        </div>
    );
}

function Stat({ label, value }) {
    return (
        <div style={{
            background: "var(--bg-surface)",
            border: "1px solid var(--border)",
            borderRadius: 8,
            padding: "12px 18px",
            minWidth: 128,
        }}>
            <div style={{ color: "var(--text-muted)", fontSize: 11, marginBottom: 4 }}>{label}</div>
            <div style={{ color: "var(--text-primary)", fontSize: 22, fontWeight: 800 }}>{value}</div>
        </div>
    );
}

function Message({ icon: Icon, message, color, compact = false }) {
    return (
        <div className="flex items-center gap-2" style={{
            background: "var(--bg-elevated)",
            border: "1px solid var(--border)",
            borderRadius: 6,
            color,
            fontSize: 13,
            marginBottom: compact ? 12 : 16,
            padding: "10px 12px",
        }}>
            <Icon size={14} style={{ flexShrink: 0 }} />
            <span>{message}</span>
        </div>
    );
}

function InputField({ label, type = "text", ...props }) {
    return (
        <label style={{ display: "block" }}>
            <span style={labelStyle}>{label}</span>
            <input {...props} type={type} style={{ ...fieldWrapStyle, ...fieldStyle }} />
        </label>
    );
}

function SelectField({ label, children, ...props }) {
    return (
        <label style={{ display: "block" }}>
            <span style={labelStyle}>{label}</span>
            <select {...props} style={{ ...fieldWrapStyle, ...fieldStyle, width: "100%", height: 40 }}>
                {children}
            </select>
        </label>
    );
}

function Badge({ children, tone }) {
    const colors = {
        danger: { bg: "rgba(220, 38, 38, 0.08)", color: "var(--red)", border: "rgba(220, 38, 38, 0.24)" },
        success: { bg: "var(--green-glow)", color: "var(--green)", border: "rgba(4, 120, 87, 0.24)" },
        warning: { bg: "rgba(180, 83, 9, 0.08)", color: "var(--yellow)", border: "rgba(180, 83, 9, 0.24)" },
        neutral: { bg: "var(--bg-elevated)", color: "var(--text-secondary)", border: "var(--border)" },
    };
    const color = colors[tone] || colors.neutral;

    return (
        <span style={{
            background: color.bg,
            border: `1px solid ${color.border}`,
            borderRadius: 20,
            color: color.color,
            display: "inline-flex",
            fontSize: 11,
            fontWeight: 700,
            padding: "3px 10px",
            whiteSpace: "nowrap",
        }}>
            {children}
        </span>
    );
}

function RelevanceBar({ similarity }) {
    const percentage = Math.round(similarity * 100);
    const getColor = () => {
        if (percentage >= 80) return "var(--green)";
        if (percentage >= 60) return "var(--yellow)";
        return "var(--red)";
    };

    return (
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div
                style={{
                    width: 80,
                    height: 6,
                    background: "var(--bg-elevated)",
                    borderRadius: 3,
                    overflow: "hidden",
                    border: "1px solid var(--border)",
                }}
            >
                <div
                    style={{
                        width: `${percentage}%`,
                        height: "100%",
                        background: getColor(),
                        transition: "width 0.3s ease",
                    }}
                />
            </div>
            <span style={{ fontSize: 11, fontWeight: 600, color: "var(--text-muted)", minWidth: 30 }}>
                {percentage}%
            </span>
        </div>
    );
}

const panelStyle = {
    background: "var(--bg-surface)",
    border: "1px solid var(--border)",
    borderRadius: 8,
    marginBottom: 20,
    padding: 20,
};

const labelStyle = {
    color: "var(--text-secondary)",
    display: "block",
    fontSize: 12,
    fontWeight: 600,
    marginBottom: 6,
};

const fieldWrapStyle = {
    background: "var(--bg-elevated)",
    border: "1px solid var(--border)",
    borderRadius: 6,
    padding: "9px 11px",
};

const fieldStyle = {
    background: "transparent",
    border: "none",
    color: "var(--text-primary)",
    fontSize: 14,
    outline: "none",
    width: "100%",
};

const searchStyle = {
    background: "var(--bg-elevated)",
    border: "1px solid var(--border)",
    borderRadius: 8,
    padding: "6px 12px",
    width: 220,
};

const thStyle = {
    borderBottom: "1px solid var(--border)",
    color: "var(--text-muted)",
    fontFamily: "var(--font-mono)",
    fontSize: 10,
    fontWeight: 500,
    letterSpacing: "0.08em",
    padding: "10px 14px",
    textAlign: "left",
    textTransform: "uppercase",
    whiteSpace: "nowrap",
};

const tdStyle = {
    borderBottom: "1px solid var(--border)",
    color: "var(--text-secondary)",
    fontSize: 13,
    padding: "12px 14px",
    verticalAlign: "top",
};

function submitStyle(saving) {
    return {
        alignItems: "center",
        background: saving ? "var(--border-bright)" : "var(--accent)",
        border: "none",
        borderRadius: 6,
        color: "white",
        cursor: saving ? "not-allowed" : "pointer",
        display: "flex",
        fontSize: 13,
        fontWeight: 700,
        gap: 8,
        minHeight: 38,
        padding: "0 14px",
    };
}

const secondaryButtonStyle = {
    alignItems: "center",
    background: "var(--bg-elevated)",
    border: "1px solid var(--border)",
    borderRadius: 6,
    color: "var(--text-secondary)",
    cursor: "pointer",
    display: "flex",
    fontSize: 13,
    fontWeight: 700,
    gap: 8,
    minHeight: 38,
    padding: "0 14px",
};

function iconButtonStyle(background) {
    return {
        alignItems: "center",
        background,
        border: "none",
        borderRadius: 6,
        color: "white",
        cursor: "pointer",
        display: "flex",
        fontSize: 12,
        fontWeight: 700,
        gap: 5,
        padding: "7px 10px",
    };
}

export default Tasks;
