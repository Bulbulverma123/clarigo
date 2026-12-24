
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api";

const Signup = () => {
    const navigate = useNavigate();
    const timerRef = useRef(null);

    const [form, setForm] = useState({
        name: "",
        email: "",
        password: "",
        role: ""
    });

    const [errors, setErrors] = useState({});
    const [message, setMessage] = useState({ text: "", type: "" });
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        return () => {
            if (timerRef.current) {
                clearTimeout(timerRef.current);
            }
        };
    }, []);

    const validate = () => {
        const newErrors = {};

        if (!form.name.trim()) {
            newErrors.name = "Name is required";
        }

        if (!form.email.trim()) {
            newErrors.email = "Email is required";
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
            newErrors.email = "Enter valid email";
        }

        if (!form.password) {
            newErrors.password = "Password is required";
        } else if (form.password.length < 6) {
            newErrors.password = "Minimum 6 characters required";
        }

        if (!form.role) {
            newErrors.role = "Please select role";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage({ text: "", type: "" });

        if (!validate()) return;

        setSubmitting(true);

        try {
            await api.post("/auth/signup", {
                name: form.name.trim(),
                email: form.email.trim(),
                password: form.password,
                role: form.role
            });

            setMessage({
                text: "Signup successful! Redirecting to login...",
                type: "success"
            });

            timerRef.current = setTimeout(() => navigate("/login"), 1000);

        } catch (error) {
            setMessage({
                text: error.response?.data?.message || "Signup failed",
                type: "error"
            });
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="auth-container">
            <form onSubmit={handleSubmit} className="form" noValidate>
                <h2>Signup</h2>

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
                    placeholder="Password"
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

                <button type="submit" disabled={submitting}>
                    {submitting ? "Signing up..." : "Signup"}
                </button>

                {message.text && (
                    <p className={message.type === "success" ? "success" : "error"}>
                        {message.text}
                    </p>
                )}

                <p className="auth-link">
                    Already registered? <Link to="/login">Login</Link>
                </p>
            </form>
        </div>
    );
};

export default Signup;
