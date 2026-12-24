
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Header = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    return (
        <header className="header">
            <div className="brand">
                <span className="brand-mark">C</span>
                <div className="brand-text">
                    <h2>Clarigo</h2>
                    <span className="brand-sub">Role Management</span>
                </div>
            </div>

            <div className="header-right">
                {user ? (
                    <>
                        <span className="header-user">
                            {user.name}
                        </span>

                        <span className={`badge ${user.role === "Admin" ? "badge-admin" : "badge-user"}`}>
                            {user.role}
                        </span>

                        <button type="button" className="btn-logout" onClick={handleLogout}>
                            Logout
                        </button>
                    </>
                ) : (
                    <>
                        <Link to="/login" className="nav-link">Login</Link>
                        <Link to="/signup" className="nav-link nav-link-primary">Signup</Link>
                    </>
                )}
            </div>
        </header>
    );
};

export default Header;
