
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
            <h2>Role Management</h2>

            <div className="header-right">
                {user ? (
                    <>
                        <span className="header-user">
                            {user.name}
                        </span>

                        <span className={`badge ${user.role === "Admin" ? "badge-admin" : "badge-user"}`}>
                            {user.role}
                        </span>

                        <button type="button" onClick={handleLogout}>
                            Logout
                        </button>
                    </>
                ) : (
                    <>
                        <Link to="/login">Login</Link>
                        {" | "}
                        <Link to="/signup">Signup</Link>
                    </>
                )}
            </div>
        </header>
    );
};

export default Header;
