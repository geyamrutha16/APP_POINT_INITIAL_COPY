import React, { useState, useEffect } from 'react';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import AdminDashboard from '../components/AdminDashboard.js';
import PromotionDashboard from '../components/PromotionDashboard.js';
import VerifyForms from '../components/VerifyForms.js';
import PastForms from '../components/PastForms.js';
import InternalEventList from '../components/InternalEventList';
import CertificatesList from '../components/CertificatesList.js';
import AdminFormCreator from '../components/AdminformCreator.js';
import ViewForms from '../components/ViewForm.js';
import EventListWithParticipants from '../components/EventListWithParticipants.js';
import UserRegistrationForm from '../components/UserRegistrationForm.js';
import RegistrationForm from '../components/RegistrationForm.js';
import ParticipantsList from '../components/ParticipationList.js';
import SubmissionsList from '../components/SubmissionsList.js';
import ViewForm from '../components/ViewForm.js';


const AdminPage = ({ role }) => {
    const [activeSection, setActiveSection] = useState('Dashboard');
    const [operators, setOperators] = useState([]);
    const [newOperatorName, setNewOperatorName] = useState('');
    const [newOperatorUserName, setNewOperatorUserName] = useState('');
    const [newOperatorPassword, setNewOperatorPassword] = useState('');
    const [showOperators, setShowOperators] = useState(false);

    // Fetch operators from the database on component mount
    useEffect(() => {
        fetchOperators();
    }, []);

    const fetchOperators = async () => {
        try {
            // Ensure this endpoint matches your backend route.
            const response = await fetch('http://localhost:5000/api/admin/fetchOperator');
            const data = await response.json();
            setOperators(data.forms || data.operators || []);
            console.log('Fetched operators:', data);
        } catch (error) {
            toast.error('Error fetching operators');
        }
    };

    // Add a new operator
    const handleAddOperator = async () => {
        if (!newOperatorName || !newOperatorUserName || !newOperatorPassword) {
            toast.error('Operator fields cannot be empty');
            return;
        }
        try {
            const response = await fetch('http://localhost:5000/api/admin/addOperator', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: newOperatorName,
                    username: newOperatorUserName,
                    password: newOperatorPassword,
                }),
            });

            if (response.ok) {
                toast.success('Operator added successfully');
                fetchOperators(); // Refresh the list after adding
                setNewOperatorName('');
                setNewOperatorUserName('');
                setNewOperatorPassword('');
            } else {
                toast.error('Failed to add operator');
            }
        } catch (error) {
            toast.error('Error adding operator');
        }
    };

    // Remove an operator by ID
    const handleRemoveOperator = async (id) => {
        try {
            const response = await fetch(`http://localhost:5000/api/admin/removeOperator/${id}`, {
                method: 'DELETE',
            });
            if (response.ok) {
                toast.success('Operator removed successfully');
                fetchOperators(); // Refresh the list after removal
            } else {
                toast.error('Failed to remove operator');
            }
        } catch (error) {
            toast.error('Error removing operator');
        }
    };

    // Handle logout
    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('username');
        window.location.href = '/'; // Redirect to login page
    };

    const handleApproval = async (approvalId, action) => {
        const comment = action === "reject" ? prompt("Enter rejection reason:") : "";

        await fetch("http://localhost:5000/api/approvals/decision", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ approvalId, action, comment }),
        });

        alert(`Form ${action}ed successfully`);
    };

    return (
        <div style={{ display: 'flex', height: '100vh' }}>
            <ToastContainer />
            {/* Side Navigation Bar */}
            <nav style={styles.sidebar}>
                <h2 style={styles.sidebarHeader}>DASHBOARD</h2>
                <ul style={styles.navList}>
                    {['Dashboard', 'Promotion Dashboard', 'View Registrations', 'Participants', 'Verify Approvals', 'Past Approvals', 'Certificates', 'Operators', 'Profile'].map((section) => (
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

                {activeSection === 'Verify Approvals' && <VerifyForms />}

                {/*{activeSection === 'Registrations' && <AdminFormCreator />}*/}

                {activeSection === 'View Registrations' && <RegistrationForm />}

                {activeSection === 'Participants' && <InternalEventList />}

                {activeSection === 'ParticipationList' && <ParticipantsList />}

                {activeSection === 'Submissions List' && <SubmissionsList />}

                {activeSection === 'Past Approvals' && <PastForms />}

                {activeSection === 'List' && <EventListWithParticipants />}

                {activeSection === 'Certificates' && <CertificatesList />}

                {activeSection === 'Internal Events List' && <InternalEventList />}

                {activeSection === 'Operators' && (
                    <div>
                        <h2 style={{ position: 'relative', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            Manage Operators
                            {/* View Operators Button - Positioned Top Right Below Heading */}
                            <button
                                onClick={() => setShowOperators(!showOperators)}

                                style={styles.button}

                            >
                                {showOperators ? 'Hide Operators' : 'View Operators'}
                            </button>
                        </h2>

                        {/* Add Operator Form */}
                        <div style={styles.form}>
                            <input
                                type="text"
                                placeholder="Enter operator name"
                                value={newOperatorName}
                                onChange={(e) => setNewOperatorName(e.target.value)}
                                style={styles.input}
                            />
                            <input
                                type="text"
                                placeholder="Enter operator username"
                                value={newOperatorUserName}
                                onChange={(e) => setNewOperatorUserName(e.target.value)}
                                style={styles.input}
                            />
                            <input
                                type="text"
                                placeholder="Enter operator password"
                                value={newOperatorPassword}
                                onChange={(e) => setNewOperatorPassword(e.target.value)}
                                style={styles.input}
                            />
                            <button onClick={handleAddOperator} style={styles.button}>
                                Add Operator
                            </button>
                        </div>

                        {/* Display Operators List */}
                        {showOperators && (
                            <div style={styles.operatorList}>
                                {operators.length > 0 ? (
                                    operators.map((operator) => (
                                        <div key={operator._id || operator.id} style={styles.operatorItem}>
                                            <p><strong>Name:</strong> {operator.name}</p>
                                            <p><strong>Username:</strong> {operator.username}</p>
                                            <button onClick={() => handleRemoveOperator(operator._id || operator.id)} style={styles.buttonSmall}>
                                                Remove
                                            </button>
                                        </div>
                                    ))
                                ) : (
                                    <p>No operators available.</p>
                                )}
                            </div>
                        )}
                    </div>
                )}


                {activeSection === 'Dashboard' && (
                    <AdminDashboard />
                )}

                {activeSection === 'Promotion Dashboard' && (
                    <PromotionDashboard />
                )}

                {activeSection === 'Profile' && (
                    <div style={styles.container}>
                        <h2 style={styles.heading}>Profile</h2>
                        <div style={styles.profileInfo}>
                            <p style={styles.username}>
                                <span style={styles.label}>Username:</span> {"Admin"}
                            </p>
                            <button onClick={handleLogout} style={styles.logoutButton}>
                                <span style={styles.logoutIcon}>🚪</span> Logout
                            </button>
                        </div>
                    </div>
                )}

            </div>
        </div>
    );
};

// Styles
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
        flex: 1,
        padding: '20px',
    },
    form: {
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
        marginTop: '20px',
    },
    input: {
        padding: '10px',
        fontSize: '1rem',
        borderRadius: '4px',
        border: '1px solid #ccc',
        width: '300px',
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
        marginTop: '10px',
    },
    operatorList: {
        marginTop: '20px',
    },
    operatorItem: {
        background: '#f4f4f4',
        padding: '10px',
        marginBottom: '10px',
        borderRadius: '4px',
    },
    buttonSmall: {
        padding: '5px 10px',
        fontSize: '0.9rem',
        margin: '5px',
        cursor: 'pointer',
    },
};

export default AdminPage;
