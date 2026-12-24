
import { useState } from "react";
import api from "../api";

const UserModal = ({ selectedUser, onClose, onSuccess }) => {
    const isEdit = Boolean(selectedUser);

    const [form, setForm] = useState({
        name: selectedUser?.name || "",
        email: selectedUser?.email || "",
        password: "",
        role: selectedUser?.role || ""
    });

    const [errors, setErrors] = useState({});
    const [message, setMessage] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const validate = () => {
        const newErrors = {};

        if (!form.name.trim()) {
            newErrors.name = "Name is required";
        }

        if (!form.email.trim()) {
            newErrors.email = "Email is required";
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
            newErrors.email = "Invalid email";
        }

        if (!isEdit && !form.password) {
            newErrors.password = "Password is required";
        } else if (form.password && form.password.length < 6) {
            newErrors.password = "Minimum 6 characters required";
        }

        if (!form.role) {
            newErrors.role = "Role is required";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage("");

        if (!validate()) return;

        setSubmitting(true);

        const payload = {
            name: form.name.trim(),
            email: form.email.trim(),
            role: form.role
        };

        if (form.password) {
            payload.password = form.password;
        }

        try {
            let res;
            if (isEdit) {
                res = await api.put(`/users/${selectedUser._id}`, payload);
            } else {
                res = await api.post("/users", payload);
            }

            onSuccess(isEdit ? "updated" : "added", res.data?.user);
            onClose();

        } catch (error) {
            setMessage(
                error.response?.data?.message || "Operation failed"
            );
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div
            className="modal-overlay"
            onClick={(e) => {
                if (e.target === e.currentTarget) onClose();
            }}
        >
            <form className="modal" onSubmit={handleSubmit} noValidate>
                <h2>{isEdit ? "Edit User" : "Add User"}</h2>

                <input
                    placeholder="Full Name"
                    value={form.name}
                    onChange={(e) => setForm({
                        ...form, name: e.target.value
                    })}
                />
                {errors.name && <p className="error">{errors.name}</p>}

                <input
                    type="email"
                    placeholder="Email"
                    value={form.email}
                    onChange={(e) => setForm({
                        ...form, email: e.target.value
                    })}
                />
                {errors.email && <p className="error">{errors.email}</p>}

                <input
                    type="password"
                    placeholder={isEdit ? "New Password (optional)" : "Password"}
                    value={form.password}
                    onChange={(e) => setForm({
                        ...form, password: e.target.value
                    })}
                />
                {errors.password && <p className="error">{errors.password}</p>}

                <select
                    value={form.role}
                    onChange={(e) => setForm({
                        ...form, role: e.target.value
                    })}
                >
                    <option value="">Select Role</option>
                    <option value="Admin">Admin</option>
                    <option value="User">User</option>
                </select>
                {errors.role && <p className="error">{errors.role}</p>}

                {message && <p className="error">{message}</p>}

                <div className="modal-actions">
                    <button type="submit" disabled={submitting}>
                        {submitting
                            ? "Saving..."
                            : isEdit ? "Update" : "Add User"}
                    </button>

                    <button
                        type="button"
                        className="btn-secondary"
                        onClick={onClose}
                    >
                        Cancel
                    </button>
                </div>
            </form>
        </div>
    );
};

export default UserModal;
