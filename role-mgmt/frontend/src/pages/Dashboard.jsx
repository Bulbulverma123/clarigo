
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

    return (
        <div className="dashboard">
            {user?.role === "Admin" ? (
                <>
                    <div className="dashboard-header">
                        <h2>Admin Dashboard</h2>
                        <button type="button" onClick={handleAdd}>
                            + Add User
                        </button>
                    </div>

                    {message.text && (
                        <p className={message.type === "success" ? "success" : "error"}>
                            {message.text}
                        </p>
                    )}

                    <table>
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Role</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody>
                            {users.length === 0 ? (
                                <tr>
                                    <td colSpan="4" style={{ textAlign: "center" }}>
                                        No users found
                                    </td>
                                </tr>
                            ) : (
                                users.map((item) => (
                                    <tr key={item._id}>
                                        <td>{item.name}</td>
                                        <td>{item.email}</td>
                                        <td>
                                            <span className={`badge ${item.role === "Admin" ? "badge-admin" : "badge-user"}`}>
                                                {item.role}
                                            </span>
                                        </td>

                                        <td>
                                            <button
                                                type="button"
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

                    {showModal && (
                        <UserModal
                            key={selectedUser?._id || "new"}
                            selectedUser={selectedUser}
                            onClose={() => setShowModal(false)}
                            onSuccess={handleModalSuccess}
                        />
                    )}
                </>
            ) : (
                <div className="welcome-card">
                    <h2>Welcome, {user?.name}!</h2>

                    <p>You are successfully logged in.</p>

                    <h3>Role: {user?.role}</h3>

                    <button type="button" onClick={handleLogout}>
                        Logout
                    </button>
                </div>
            )}
        </div>
    );
};

export default Dashboard;
