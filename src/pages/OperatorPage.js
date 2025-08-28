import React, { useState, useRef } from 'react';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import UploadExcel from '../components/UploadExcel.js';
import Forms from '../components/Forms.js';
import PastForms from '../components/PastForms.js';
import AdminFormCreator from '../components/AdminformCreator.js';
import RegistrationForm from '../components/RegistrationForm.js';
//import InternalEventUploadForm from '../components/InternalEventUploadForm';
//import InternalEventsListOperator from '../components/InternalEventListOperator.js';

const OperatorPage = ({ username }) => {
    const [activeSection, setActiveSection] = useState('Approvals');
    const [formData, setFormData] = useState({
        hallticket_number: '',
        student_name: '',

        sem: '',
        section: '',
        certificates: [{ file: null, eventType: "", points: 0 }]
    });

    const fileInputRefs = useRef([]);
    const [loading, setLoading] = useState(false);
    const [isUploading, setIsUploading] = useState(false);

    // Handle logout
    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('username');
        window.location.href = '/'; // Redirect to login page
    };

    return (
        <div style={{ display: 'flex', height: '100vh' }}>
            {/* Side Navigation Bar */}
            <ToastContainer />
            <nav style={styles.sidebar}>
                <h2 style={styles.sidebarHeader}>DASHBOARD</h2>
                <ul style={styles.navList}>
                    {['Approvals', 'Past Approvals', 'Registrations', 'View Registrations', 'Student Records', 'Profile'].map((section) => (
                        <li
                            key={section}
                            style={{
                                ...styles.navItem,
                                backgroundColor: activeSection === section ? '#555' : 'transparent',
                            }}
                            onClick={() => setActiveSection(section)}
                            onMouseOver={(e) => (e.target.style.backgroundColor = '#666')}
                            onMouseOut={(e) =>
                                (e.target.style.backgroundColor = activeSection === section ? '#555' : 'transparent')
                            }
                        >
                            {section.charAt(0).toUpperCase() + section.slice(1)}
                        </li>
                    ))}
                </ul>
            </nav>

            {/* Main Content */}
            <div style={styles.content}>
                <div className="container">
                    <h1 className="text-center">
                        <span className="badge rounded-pill text-bg-primary">VERIFYPOINT</span>
                    </h1>
                </div>
                {/*
                {activeSection === 'Internal Lists Upload' && (
                    <InternalEventUploadForm />
                )
                }
                {activeSection === 'Internal Lists' && (
                    <InternalEventsListOperator />
                )
                }
                */}
                {activeSection === 'Approvals' && (
                    <Forms />
                )
                }

                {activeSection === 'Past Approvals' && (
                    <PastForms />
                )}

                {activeSection === 'Registrations' && <AdminFormCreator />}

                {activeSection === 'View Registrations' && <RegistrationForm />}

                {
                    activeSection === 'Student Records' && (
                        <UploadExcel />
                    )
                }

                {activeSection === 'Profile' && (
                    <div style={styles.container}>
                        <h2 style={styles.heading}>Profile</h2>
                        <div style={styles.profileInfo}>
                            <p style={styles.username}>
                                <span style={styles.label}>Username:</span> {username || "Guest"}
                            </p>
                            <button onClick={handleLogout} style={styles.logoutButton}>
                                <span style={styles.logoutIcon}>🚪</span> Logout
                            </button>
                        </div>
                    </div>
                )}
            </div >
        </div >
    );
};

const styles = {
    container: {
        maxWidth: "400px",
        margin: "50px auto",
        padding: "20px",
        border: "1px solid #ccc",
        borderRadius: "8px",
        backgroundColor: "#f9f9f9",
        boxShadow: "0 4px 8px rgba(0, 0, 0, 0.1)",
        textAlign: "center",
    },
    heading: {
        marginBottom: "20px",
        color: "#333",
        fontSize: "24px",
        fontWeight: "bold",
    },
    profileInfo: {
        display: "flex",
        flexDirection: "column",
        gap: "15px",
        alignItems: "center",
    },
    username: {
        fontSize: "18px",
        color: "#555",
        margin: "0",
    },
    label: {
        fontWeight: "bold",
        color: "#333",
    },
    logoutButton: {
        padding: "10px 20px",
        backgroundColor: "#ff4d4d",
        color: "#fff",
        border: "none",
        borderRadius: "4px",
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        gap: "10px",
        transition: "background-color 0.3s ease",
    },
    logoutButtonHover: {
        backgroundColor: "#cc0000",
    },
    logoutIcon: {
        fontSize: "18px",
    },
    sidebar: {
        position: 'fixed',
        width: '250px',
        height: '100vh',
        backgroundColor: '#333',
        color: '#fff',
        padding: '20px',
        display: 'flex',
        flexDirection: 'column',
        zIndex: '1000'
    },
    sidebarHeader: {
        fontSize: '1.5rem',
        marginBottom: '20px',
    },
    navList: {
        listStyleType: 'none',
        padding: 0,
    },
    navItem: {
        padding: '10px',
        cursor: 'pointer',
        borderRadius: '4px',
        marginBottom: '10px',
    },
    content: {
        marginLeft: '250px',
        position: 'relative',
        flex: 1,
        padding: '20px',
    },
    form: {
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
        marginTop: '30px',
    },
    input: {
        padding: '10px',
        fontSize: '1rem',
        borderRadius: '4px',
        border: '1px solid #ccc',
    },
    button: {
        padding: '10px 20px',
        fontSize: '1rem',
        color: '#fff',
        backgroundColor: '#007bff',
        border: 'none',
        borderRadius: '4px',
        cursor: 'pointer',
        width: '300px',
        margingLeft: '1000px'
    },
    label: {
        fontWeight: 'bold',
    },
    highlight: {
        backgroundColor: 'yellow',
        fontWeight: 'bold'
    }


};

export default OperatorPage;
