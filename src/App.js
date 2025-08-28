import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'; // Update import for Router, Routes, and Route
import AdminPage from './pages/AdminPage';
import OperatorPage from './pages/OperatorPage';
import LoginPage from './pages/LoginPage';
import HomePage from './pages/HomePage';
import Login from './pages/Login';
import NotFound from './pages/NotFound';
import { useLocation } from "react-router-dom";
import UserForm from "./pages/UserForm";

const OperatorRoute = () => {
  const location = useLocation();
  const username = location.state?.username || localStorage.getItem("username") || "Guest";

  return <OperatorPage username={username} />;
};

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/login/admin" element={<LoginPage role="admin" />} />
        <Route path="/login/operator" element={<LoginPage role="operator" />} />
        <Route path="/operator" element={<OperatorRoute />} />
        <Route path="/admin" element={<AdminPage role="admin" />} />
        <Route path="*" element={<NotFound />} />
        <Route path="/form/:id" element={<UserForm />} />
      </Routes>
    </Router>
  );
}

export default App;
