import React, { useState, useEffect, useRef } from 'react';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const PastForms = () => {
    const [formData, setFormData] = useState({
        hallticket_number: '',
        student_name: '',
        sem: '',
        section: '',
        certificates: [{ file: null, eventType: "", pointsAdded: "" }]
    });
    const [pastForms, setPastForms] = useState([]);
    const [deleteDate, setDeleteDate] = useState("");
    const [loading, setLoading] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const [loadingForms, setLoadingForms] = useState({});
    const API_BASE = process.env.REACT_APP_API_BASE || 'http://localhost:5000';
    const [searchTerm, setSearchTerm] = useState("");

    // Filtering and sorting forms by recent id (most recent first)
    const filteredForms = pastForms
        .filter((form) =>
            form.hallticket_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
            form.student_name.toLowerCase().includes(searchTerm.toLowerCase())
        )
        .sort((a, b) => b.id - a.id);

    const handleRemoveForm = async (hallticket_number) => {
        setLoadingForms((prev) => ({ ...prev, [hallticket_number]: true })); // Set loading for the specific form

        try {
            const response = await fetch(`http://localhost:5000/api/operator/deleteforms/${hallticket_number}`, {
                method: "DELETE",
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to delete form");
            }

            toast.success("Form removed successfully");
            fetchPastForms(); // Refresh the form list
        } catch (error) {
            toast.error(`Error: ${error.message}`);
            console.error(error);
        } finally {
            setLoadingForms((prev) => ({ ...prev, [hallticket_number]: false })); // Reset loading state
        }
    };

    // Delete forms based on selected date
    const handleDeleteByDate = async () => {
        if (!deleteDate) {
            toast.error("Please select a date before deleting.");
            return;
        }

        const confirmDelete = window.confirm(`Are you sure you want to delete all forms before ${deleteDate}?`);
        if (!confirmDelete) return;

        try {
            const response = await fetch(`${API_BASE}/api/operator/deleteFormsBeforeDate`, {
                method: "DELETE",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ deleteDate }),
            });

            const data = await response.json();

            if (response.ok) {
                // Remove the deleted forms from the frontend state
                setPastForms((prevForms) => prevForms.filter(form => new Date(form.dateUploaded) >= new Date(deleteDate)));
                toast.success(`${data.deletedCount} forms deleted successfully`);
            } else {
                toast.error(data.message || "Failed to delete forms");
            }
        } catch (error) {
            console.error("Error deleting forms:", error);
            toast.error("Error deleting forms. Please try again.");
        }
    };

    const fetchPastForms = async () => {
        try {
            const response = await fetch(`${API_BASE}/api/operator/past-forms`);

            if (response.status === 404) {
                console.error('Endpoint not found.');
                setPastForms([]);  // If 404, set empty array
                return;
            }

            if (!response.ok) {
                throw new Error(`HTTP error! Status: ${response.status}`);
            }

            const data = await response.json();

            setPastForms((data.forms || []).reverse());  // Ensure newest form appears first

        } catch (error) {
            toast.error('Error fetching past forms');
            console.error('Error fetching past forms:', error);
        }
    };


    // Call fetchPastForms inside useEffect on component mount
    useEffect(() => {
        fetchPastForms();
    }, []);


    return (
        <div className="past-forms-container">
            {/* Top-right delete button with date input */}
            <div style={{ display: "flex", justifyContent: "flex-end", alignItems: "center", marginBottom: "20px" }}>
                <input
                    type="date"
                    value={deleteDate}
                    onChange={(e) => setDeleteDate(e.target.value)}
                    style={{ padding: "5px", marginRight: "10px" }}
                />
                <button
                    style={{
                        padding: "10px 15px",
                        fontSize: "1rem",
                        color: "#fff",
                        backgroundColor: "#dc3545",
                        border: "none",
                        borderRadius: "4px",
                        cursor: "pointer",
                        transition: "background-color 0.3s ease-in-out",
                    }}
                    onClick={handleDeleteByDate}
                >
                    Delete Forms Before Date
                </button>
            </div>

            <h2 className="section-title" style={{ marginBlock: "50px" }}>Past Submitted Forms</h2>
            <input
                style={{ marginBottom: "30px", width: "300px" }}
                type="text"
                placeholder="Search by Hall Ticket Number..."
                className="search-input"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
            />

            <div className="form-cards">
                {searchTerm.trim() === "" ? (
                    <p className="no-forms">Enter a Hall Ticket Number to search.</p>
                ) : filteredForms.length > 0 ? (
                    filteredForms.map((form) => (
                        <div key={form.id} className="form-card" style={{ backgroundColor: "lightblue", margin: "20px", padding: "20px" }}>
                            <p><strong>Hall Ticket:</strong> {form.hallticket_number}</p>
                            <p><strong>Name:</strong> {form.student_name}</p>
                            <p><strong>Semester:</strong> {form.sem}</p>
                            <p><strong>Section:</strong> {form.section}</p>
                            {form.certificates && form.certificates.map((certificate, index) => (
                                <div key={index}>
                                    <p>
                                        <strong>Certificate File URL:</strong>{" "}
                                        <a href={certificate.fileUrl} target="_blank" rel="noopener noreferrer">{certificate.fileUrl}</a>
                                    </p>
                                    <p><strong>EventType :</strong> {certificate.eventType}</p>
                                    <p><strong>Points :</strong> {certificate.pointsAdded}</p>
                                    <p style={{ color: certificate.verified ? 'green' : 'red' }}>
                                        <strong>Verified : </strong>{certificate.verified ? "Yes" : "No"}
                                    </p>

                                </div>
                            ))}
                            <p style={{ color: form.status === 'pending' ? 'red' : 'green', fontSize: "22px" }}>
                                <strong>STATUS: {form.status}</strong>
                            </p>
                            <p><strong>Uploaded On:</strong> {new Date(form.dateUploaded).toLocaleString()}</p>

                            <button
                                style={{
                                    padding: '10px 10px',
                                    fontSize: '1rem',
                                    color: '#fff',
                                    backgroundColor: loadingForms?.[form.hallticket_number] ? "#ff5733" : "#007bff",
                                    border: 'none',
                                    borderRadius: '4px',
                                    cursor: loadingForms?.[form.hallticket_number] ? "not-allowed" : "pointer",
                                    width: '150px',
                                    margin: '50px',
                                    transition: "background-color 0.3s ease-in-out",
                                }}
                                className="edit-button"
                                onClick={() => handleRemoveForm(form.hallticket_number)}
                                disabled={loadingForms?.[form.hallticket_number]}
                            >
                                {loadingForms?.[form.hallticket_number] ? (
                                    <span><i className="fa fa-spinner fa-spin"></i> Removing...</span>
                                ) : "Remove Form"}
                            </button>
                        </div>
                    ))
                ) : (
                    <p className="no-forms">No matching forms found.</p>
                )}
            </div>
        </div>
    )
}

export default PastForms
