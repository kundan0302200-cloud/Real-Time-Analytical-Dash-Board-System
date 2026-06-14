import { useState, useEffect } from "react";
import {
    FiAlertCircle,
    FiCheckCircle,
    FiLock,
    FiMail,
    FiPhone,
    FiPlus,
    FiSave,
    FiX,
    FiUser,
} from "react-icons/fi";

import UserTable from "../components/UserTable";

import API, {
    getApiErrorMessage,
} from "../api/axios";

const emptyForm = {
    fullname: "",
    phone: "",
    email: "",
    password: "",
    role: "1",
    status: "1",
};

function getRequestErrorMessage(error, fallback) {

    const data = error?.response?.data;

    if (typeof data === "string") return data;
    if (typeof data?.message === "string") return data.message;
    if (typeof data?.detail === "string") return data.detail;
    if (typeof data?.detail?.message === "string") return data.detail.message;

    if (error?.response?.status) {
        return `${fallback} Server returned ${error.response.status}.`;
    }

    return error?.message || fallback;
}

function Users() {

    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [formData, setFormData] =
        useState(emptyForm);

    const [saving, setSaving] =
        useState(false);

    const [formError, setFormError] =
        useState("");

    const [success, setSuccess] =
        useState("");

    // EDIT MODE
    const [editingUser, setEditingUser] =
        useState(null);

    // FETCH USERS
    const fetchUsers = async () => {

        setLoading(true);

        try {

            const response =
                await API.get(
                    "/auth/getallusers/1/50"
                );

            if (response.data.code === 200) {

                setUsers(
                    response.data.users || []
                );

                setError("");

            } else {

                setUsers([]);

                setError(
                    response.data.message ||
                    "Failed to load users."
                );
            }

        } catch (err) {

            setUsers([]);

            setError(
                getApiErrorMessage(
                    err,
                    "Failed to load users."
                )
            );

        } finally {

            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    // INPUT CHANGE
    const handleChange = (e) => {

        setFormError("");
        setSuccess("");

        setFormData({
            ...formData,
            [e.target.name]:
                e.target.value,
        });
    };

    // CREATE / UPDATE USER
    const handleSubmit = async (e) => {

        e.preventDefault();

        const {
            fullname,
            phone,
            email,
            password,
            role,
            status,
        } = formData;

        if (
            !fullname.trim() ||
            !phone.trim() ||
            !email.trim()
        ) {

            setFormError(
                "Please complete all user details."
            );

            return;
        }

        setSaving(true);

        try {

            const payload = {
                id: editingUser?.id,

                fullname:
                    fullname.trim(),

                phone:
                    phone.trim(),

                email:
                    email.trim(),

                password,

                role:
                    Number(role),

                status:
                    Number(status),
            };

            const response = editingUser
                ? await API.put(
                    `/auth/updateuser/${editingUser.id}`,
                    payload
                )
                : await API.post(

                    "/auth/saveuser",

                    payload
                );

            if (
                response.data.code === 200 ||
                response.data.code === 201
            ) {

                setSuccess(

                    editingUser
                        ? "User updated successfully."
                        : "User created successfully."
                );

                setFormData(
                    emptyForm
                );

                setEditingUser(null);

                await fetchUsers();

            } else {

                setFormError(
                    response.data.message ||
                    `Operation failed. Server code: ${response.data.code ?? "unknown"}.`
                );
            }

        } catch (err) {

            setFormError(
                err?.response?.status === 404
                    ? "Update endpoint not found. Add PUT /auth/updateuser/{ID} in Spring Boot."
                    : getRequestErrorMessage(
                    err,
                    "Operation failed."
                )
            );

        } finally {

            setSaving(false);
        }
    };

    // EDIT USER
    const handleEdit = async (user) => {

        setFormError("");
        setSuccess("");

        setEditingUser(user);

        try {

            const response =
                await API.get(
                    `/auth/getuser/${user.id}`
                );

            if (response.data.code !== 200) {

                setFormError(
                    response.data.message ||
                    "Failed to load user details."
                );

                return;
            }

            const selectedUser =
                response.data.user || user;

            setFormData({

                fullname:
                    selectedUser.fullname || "",

                phone:
                    selectedUser.phone || "",

                email:
                    selectedUser.email || "",

                password: "",

                role:
                    String(selectedUser.role || 1),

                status:
                    String(selectedUser.status ?? 1),
            });

        } catch (err) {

            setFormError(
                getApiErrorMessage(
                    err,
                    "Failed to load user details."
                )
            );
        }

        window.scrollTo({
            top: 0,
            behavior: "smooth",
        });
    };

    // DELETE USER
    const handleDelete = async (ID) => {

        const confirmDelete =
            window.confirm(
                "Are you sure you want to delete this user?"
            );

        if (!confirmDelete) return;

        try {

            const response =
                await API.delete(
                    `/auth/deleteuser/${ID}`
                );

            if (response.data.code === 200) {

                setSuccess(
                    "User deleted successfully."
                );

                await fetchUsers();

            } else {

                setError(
                    response.data.message ||
                    "Delete failed."
                );
            }

        } catch (err) {

            setError(
                getApiErrorMessage(
                    err,
                    "Delete failed."
                )
            );
        }
    };

    const handleCancelEdit = () => {

        setEditingUser(null);
        setFormData(emptyForm);
        setFormError("");
        setSuccess("");
    };

    return (

        <div
            style={{
                padding:
                    "28px 32px",

                maxWidth: 1200,
            }}
        >

            {/* HEADER */}
            <div
                style={{
                    marginBottom: 24,
                }}
            >

                <h1
                    style={{
                        fontSize: 24,
                        fontWeight: 700,
                        marginBottom: 4,
                    }}
                >
                    Users
                </h1>

                <p
                    style={{
                        color:
                            "var(--text-secondary)",

                        fontSize: 13,
                    }}
                >
                    Manage all registered users
                </p>
            </div>

            {/* ERROR */}
            {error && (

                <Message
                    icon={FiAlertCircle}
                    message={error}
                    color="var(--red)"
                />
            )}

            {/* STATS */}
            <div
                className="flex gap-4 mb-6"
            >

                {[
                    {
                        label: "Total",
                        value: users.length,
                        color:
                            "var(--text-primary)",
                    },

                    {
                        label: "Admins",
                        value:
                            users.filter(
                                (u) =>
                                    u.role === 3
                            ).length,

                        color:
                            "var(--red)",
                    },

                    {
                        label: "Managers",
                        value:
                            users.filter(
                                (u) =>
                                    u.role === 2
                            ).length,

                        color:
                            "var(--yellow)",
                    },

                    {
                        label: "Users",
                        value:
                            users.filter(
                                (u) =>
                                    u.role === 1
                            ).length,

                        color:
                            "var(--accent-bright)",
                    },

                ].map((s) => (

                    <div
                        key={s.label}
                        style={{
                            background:
                                "var(--bg-surface)",

                            border:
                                "1px solid var(--border)",

                            borderRadius: 10,

                            padding:
                                "12px 20px",

                            display: "flex",

                            alignItems:
                                "center",

                            gap: 10,
                        }}
                    >

                        <span
                            style={{
                                fontSize: 11,
                                color:
                                    "var(--text-muted)",
                            }}
                        >
                            {s.label}
                        </span>

                        <span
                            style={{
                                fontSize: 20,
                                fontWeight: 800,
                                color: s.color,
                            }}
                        >
                            {s.value}
                        </span>

                    </div>
                ))}
            </div>

            {/* FORM */}
            <form
                onSubmit={handleSubmit}

                style={{
                    background:
                        "var(--bg-surface)",

                    border:
                        "1px solid var(--border)",

                    borderRadius: 8,

                    marginBottom: 20,

                    padding: 20,
                }}
            >

                {/* TOP */}
                <div
                    className="flex items-center justify-between"

                    style={{
                        gap: 16,
                        marginBottom: 16,
                    }}
                >

                    <div>

                        <h2
                            style={{
                                fontSize: 16,
                                fontWeight: 700,
                            }}
                        >
                            {
                                editingUser
                                    ? "Edit User"
                                    : "Add User"
                            }
                        </h2>

                        <p
                            style={{
                                color:
                                    "var(--text-secondary)",

                                fontSize: 12,
                            }}
                        >
                            {
                                editingUser
                                    ? "Update user information."
                                    : "Create new user."
                            }
                        </p>

                    </div>

                    <div
                        style={{
                            display: "flex",
                            gap: 8,
                        }}
                    >

                        {editingUser && (

                            <button
                                type="button"
                                onClick={handleCancelEdit}
                                style={secondaryButtonStyle}
                            >
                                <FiX size={15} />
                                Cancel
                            </button>
                        )}

                        <button
                            type="submit"

                            disabled={saving}

                            style={submitStyle(
                                saving
                            )}
                        >

                            {
                                editingUser
                                    ? <FiSave size={15} />
                                    : <FiPlus size={15} />
                            }

                            {
                                saving
                                    ? "Saving..."
                                    : editingUser
                                        ? "Update User"
                                        : "Save User"
                            }

                        </button>
                    </div>

                </div>

                {/* FORM ERROR */}
                {formError && (

                    <Message
                        icon={FiAlertCircle}
                        message={formError}
                        color="var(--red)"
                        compact
                    />
                )}

                {/* SUCCESS */}
                {success && (

                    <Message
                        icon={FiCheckCircle}
                        message={success}
                        color="var(--green)"
                        compact
                    />
                )}

                {/* INPUTS */}
                <div
                    style={{
                        display: "grid",

                        gridTemplateColumns:
                            "repeat(auto-fit, minmax(190px, 1fr))",

                        gap: 12,
                    }}
                >

                    <InputField
                        icon={FiUser}
                        label="Full name"
                        name="fullname"
                        value={formData.fullname}
                        onChange={handleChange}
                    />

                    <InputField
                        icon={FiPhone}
                        label="Phone"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                    />

                    <InputField
                        icon={FiMail}
                        label="Email"
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                    />

                    <InputField
                        icon={FiLock}
                        label="Password"
                        type="password"
                        name="password"
                        value={formData.password}
                        onChange={handleChange}
                    />

                    <SelectField
                        label="Role"
                        name="role"
                        value={formData.role}
                        onChange={handleChange}
                    >

                        <option value="1">
                            User
                        </option>

                        <option value="2">
                            Manager
                        </option>

                        <option value="3">
                            Admin
                        </option>

                    </SelectField>

                    <SelectField
                        label="Status"
                        name="status"
                        value={formData.status}
                        onChange={handleChange}
                    >

                        <option value="1">
                            Active
                        </option>

                        <option value="0">
                            Inactive
                        </option>

                    </SelectField>

                </div>
            </form>

            {/* TABLE */}
            <div>

                <UserTable
                    users={users}
                    loading={loading}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                />

            </div>
        </div>
    );
}

// MESSAGE
function Message({
    icon: Icon,
    message,
    color,
    compact = false,
}) {

    return (

        <div
            className="flex items-center gap-2"

            style={{
                background:
                    "var(--bg-elevated)",

                border:
                    "1px solid var(--border)",

                borderRadius: 6,

                color,

                fontSize: 13,

                marginBottom:
                    compact
                        ? 12
                        : 16,

                padding:
                    "10px 12px",
            }}
        >

            <Icon
                size={14}
                style={{
                    flexShrink: 0,
                }}
            />

            <span>
                {message}
            </span>

        </div>
    );
}

// INPUT FIELD
function InputField({
    icon: Icon,
    label,
    type = "text",
    ...props
}) {

    return (

        <label
            style={{
                display: "block",
            }}
        >

            <span style={labelStyle}>
                {label}
            </span>

            <span
                className="flex items-center gap-2"

                style={fieldWrapStyle}
            >

                <Icon
                    size={14}

                    style={{
                        color:
                            "var(--text-muted)",

                        flexShrink: 0,
                    }}
                />

                <input
                    {...props}
                    type={type}
                    style={fieldStyle}
                />

            </span>

        </label>
    );
}

// SELECT FIELD
function SelectField({
    label,
    children,
    ...props
}) {

    return (

        <label
            style={{
                display: "block",
            }}
        >

            <span style={labelStyle}>
                {label}
            </span>

            <select
                {...props}

                style={{
                    ...fieldWrapStyle,
                    ...fieldStyle,

                    width: "100%",
                    height: 40,
                }}
            >
                {children}
            </select>

        </label>
    );
}

const labelStyle = {

    color:
        "var(--text-secondary)",

    display: "block",

    fontSize: 12,

    fontWeight: 600,

    marginBottom: 6,
};

const fieldWrapStyle = {

    background:
        "var(--bg-elevated)",

    border:
        "1px solid var(--border)",

    borderRadius: 6,

    padding: "9px 11px",
};

const fieldStyle = {

    background:
        "transparent",

    border: "none",

    color:
        "var(--text-primary)",

    fontSize: 14,

    outline: "none",

    width: "100%",
};

function submitStyle(saving) {

    return {

        alignItems: "center",

        background:
            saving
                ? "var(--border-bright)"
                : "var(--accent)",

        border: "none",

        borderRadius: 6,

        color: "white",

        cursor:
            saving
                ? "not-allowed"
                : "pointer",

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

    background:
        "var(--bg-elevated)",

    border:
        "1px solid var(--border)",

    borderRadius: 6,

    color:
        "var(--text-secondary)",

    cursor: "pointer",

    display: "flex",

    fontSize: 13,

    fontWeight: 700,

    gap: 8,

    minHeight: 38,

    padding: "0 14px",
};

export default Users;
