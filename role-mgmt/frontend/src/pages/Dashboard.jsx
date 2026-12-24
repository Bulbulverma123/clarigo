
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";
import { useAuth } from "../context/AuthContext";
import UserModal from "../components/UserModal";

const Dashboard = () => {
    const { user, logout, updateUser } = useAuth();
    const navigate = useNavigate();

    const [users, setUsers] = useState([]);
    const [selectedUser, setSelectedUser] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [message, setMessage] = useState({ text: "", type: "" });

    const fetchUsers = async () => {
        try {
            const res = await api.get("/users");
            setUsers(res.data);
        } catch (error) {
            setMessage({
                text: error.response?.data?.message || "Unable to fetch users",
                type: "error"
            });
        }
    };

    useEffect(() => {
        if (user?.role !== "Admin") return;

        let active = true;

        const loadUsers = async () => {
            try {
                const res = await api.get("/users");
                if (active) {
                    setUsers(res.data);
                }
            } catch (error) {
                if (active) {
                    setMessage({
                        text: error.response?.data?.message || "Unable to fetch users",
                        type: "error"
                    });
                }
            }
        };

        loadUsers();

        return () => {
            active = false;
        };
    }, [user]);

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    const handleDelete = async (id) => {
        const confirmDelete = window.confirm(
            "Are you sure you want to delete this user?"
        );

        if (!confirmDelete) return;

        setMessage({ text: "", type: "" });

        try {
            await api.delete(`/users/${id}`);
            setMessage({ text: "User deleted successfully", type: "success" });
            fetchUsers();
        } catch (error) {
            setMessage({
                text: error.response?.data?.message || "Delete failed",
                type: "error"
            });
        }
    };

    const handleEdit = (selected) => {
        setSelectedUser(selected);
        setShowModal(true);
    };

    const handleAdd = () => {
        setSelectedUser(null);
        setShowModal(true);
    };

    const handleModalSuccess = (action, updatedUser) => {
        setMessage({
            text: action === "updated"
                ? "User updated successfully"
                : "User added successfully",
            type: "success"
        });

        const currentUserId = user?._id || user?.id;
        if (action === "updated" && updatedUser && updatedUser._id === currentUserId) {
            updateUser(updatedUser);
            if (updatedUser.role !== "Admin") {
                return;
            }
        }

        fetchUsers();
    };

    const totalUsers = users.length;
    const adminCount = users.filter((item) => item.role === "Admin").length;
    const standardUserCount = users.filter((item) => item.role === "User").length;

    const getInitials = (name = "") =>
        name
            .trim()
            .split(/\s+/)
            .slice(0, 2)
            .map((part) => part[0]?.toUpperCase() || "")
            .join("") || "U";

    return (
        <div className="dashboard">
            {user?.role === "Admin" ? (
                <div className="dashboard-inner">
                    <div className="dashboard-header">
                        <div>
                            <p className="eyebrow">Clarigo Admin Workspace</p>
                            <h2>Admin Dashboard</h2>
                            <p className="dashboard-subtitle">
                                Manage accounts, roles, and access across Clarigo.
                            </p>
                        </div>

                        <button type="button" className="btn-primary" onClick={handleAdd}>
                            + Add User
                        </button>
                    </div>

                    <div className="stats-grid">
                        <div className="stat-card">
                            <span className="stat-label">Total Users</span>
                            <strong className="stat-value">{totalUsers}</strong>
                        </div>

                        <div className="stat-card">
                            <span className="stat-label">Administrators</span>
                            <strong className="stat-value stat-accent">{adminCount}</strong>
                        </div>

                        <div className="stat-card">
                            <span className="stat-label">Standard Users</span>
                            <strong className="stat-value stat-blue">{standardUserCount}</strong>
                        </div>
                    </div>

                    {message.text && (
                        <div className={`alert ${message.type === "success" ? "alert-success" : "alert-error"}`}>
                            {message.text}
                        </div>
                    )}

                    <div className="table-card">
                        <div className="table-card-header">
                            <h3>User Management</h3>
                            <span className="table-count">
                                {totalUsers} {totalUsers === 1 ? "member" : "members"}
                            </span>
                        </div>

                        <div className="table-wrapper">
                            <table>
                                <thead>
                                    <tr>
                                        <th>Name</th>
                                        <th>Email</th>
                                        <th>Role</th>
                                        <th className="actions-col">Actions</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {users.length === 0 ? (
                                        <tr>
                                            <td colSpan="4" className="empty-state">
                                                No users found. Click <strong>+ Add User</strong> to create one.
                                            </td>
                                        </tr>
                                    ) : (
                                        users.map((item) => (
                                            <tr key={item._id}>
                                                <td>
                                                    <div className="user-cell">
                                                        <span className="avatar-sm">
                                                            {getInitials(item.name)}
                                                        </span>
                                                        <span className="user-name">{item.name}</span>
                                                    </div>
                                                </td>
                                                <td className="user-email">{item.email}</td>
                                                <td>
                                                    <span className={`badge ${item.role === "Admin" ? "badge-admin" : "badge-user"}`}>
                                                        {item.role}
                                                    </span>
                                                </td>

                                                <td className="actions-col">
                                                    <button
                                                        type="button"
                                                        className="btn-edit"
                                                        onClick={() => handleEdit(item)}
                                                    >
                                                        Edit
                                                    </button>

                                                    <button
                                                        type="button"
                                                        className="btn-danger"
                                                        onClick={() => handleDelete(item._id)}
                                                    >
                                                        Delete
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {showModal && (
                        <UserModal
                            key={selectedUser?._id || "new"}
                            selectedUser={selectedUser}
                            onClose={() => setShowModal(false)}
                            onSuccess={handleModalSuccess}
                        />
                    )}
                </div>
            ) : (
                <div className="welcome-card">
                    <div className="avatar-lg">
                        {getInitials(user?.name)}
                    </div>

                    <p className="eyebrow">Clarigo Portal</p>
                    <h2>Welcome, {user?.name}!</h2>

                    <p className="welcome-text">
                        You are successfully logged in to your Clarigo account.
                    </p>

                    <div className="welcome-role">
                        <span>Role:</span>
                        <span className={`badge ${user?.role === "Admin" ? "badge-admin" : "badge-user"}`}>
                            {user?.role}
                        </span>
                    </div>

                    <button type="button" className="btn-primary btn-full" onClick={handleLogout}>
                        Logout
                    </button>
                </div>
            )}
        </div>
    );
};

export default Dashboard;
