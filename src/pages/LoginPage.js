// LoginPage.js
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const LoginPage = ({ role }) => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate(); // Replaces useHistory

    const handleLogin = async (e) => {
        e.preventDefault(); // Prevent form submission refresh

        if (!username || !password) {
            toast.error("Fill in all fields!", {
                position: "top-right",
                autoClose: 1000,
                hideProgressBar: false,
                closeOnClick: true,
                pauseOnHover: true,
                draggable: true,
            });
            return; // Exit function if fields are empty
        }

        // Hardcoded Admin Login
        if (username.toLowerCase() === "admin" && password === "admin123") {
            toast.success("Login Successful!", {
                position: "top-right",
                autoClose: 1000,
                hideProgressBar: false,
                closeOnClick: true,
                pauseOnHover: true,
                draggable: true,
            });

            localStorage.setItem("role", "admin");

            setTimeout(() => {
                navigate("/admin");
            }, 1000);
            return;
        }

        // Regular User Login (Backend API)
        try {
            const response = await fetch("http://localhost:5000/api/auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ username, password }),
            });

            if (!response.ok) {
                let errMessage = "Invalid credentials. Please try again.";
                try {
                    const errData = await response.json();
                    errMessage = errData.message || errMessage;
                } catch (err) {
                    console.error("Error parsing error response:", err);
                }

                toast.error(errMessage, {
                    position: "top-right",
                    autoClose: 1000,
                    hideProgressBar: false,
                    closeOnClick: true,
                    pauseOnHover: true,
                    draggable: true,
                });
                return;
            }

            const data = await response.json();
            const { token, role } = data; // Ensure backend sends role

            // Store credentials
            localStorage.setItem("token", token);
            localStorage.setItem("role", role);

            toast.success("Login Successful!", {
                position: "top-right",
                autoClose: 1000,
                hideProgressBar: false,
                closeOnClick: true,
                pauseOnHover: true,
                draggable: true,
            });

            setTimeout(() => {
                navigate(`/${role}`, { state: { username } });
            }, 1000);
        } catch (err) {
            console.error("Error during login:", err);
            toast.error("Error connecting to server. Please try again later.", {
                position: "top-right",
                autoClose: 1000,
                hideProgressBar: false,
                closeOnClick: true,
                pauseOnHover: true,
                draggable: true,
            });
        }
    };


    return (
        <>
            <ToastContainer />
            <div className="container">
                <h1 className="m-2 text-center">
                    <span className="badge rounded-pill text-bg-primary">VERIFYPOINT</span>
                </h1>
            </div>
            <div className="container">
                <h2 className="text-center">Login</h2>
                {error && <div className="alert alert-danger">{error}</div>}
                <form onSubmit={handleLogin} className="w-50 mx-auto">
                    <div className="mb-3">
                        <label htmlFor="username" className="form-label">Username</label>
                        <input
                            type="text"
                            id="username"
                            className="form-control"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                        />
                    </div>
                    <div className="mb-3">
                        <label htmlFor="password" className="form-label">Password</label>
                        <input
                            type="password"
                            id="password"
                            className="form-control"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                    </div>
                    <button type="submit" className="btn btn-primary w-100">Login</button>
                </form>
            </div>
        </>
    );
};

export default LoginPage;


