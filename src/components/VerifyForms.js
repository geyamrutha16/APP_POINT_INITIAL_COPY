import React, { useState, useEffect } from "react";
import { Loader2 } from "lucide-react";
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import axios from "axios";

const VerifyForms = () => {
    const [pendingForms, setPendingForms] = useState([]);
    const [editFormId, setEditFormId] = useState(null);
    const [editedPoints, setEditedPoints] = useState({});
    const [isVerifying, setIsVerifying] = useState(false);
    const [success, setSuccess] = useState(false);
    const [loading, setLoading] = useState(false);
    const [isUploading, setIsUploading] = useState(false);

    // Fetch Pending Forms
    const fetchPendingForms = async () => {
        try {
            const response = await axios.get("http://localhost:5000/api/operator/pending");
            console.log("Fetched Forms:", response.data);
            setPendingForms(response.data.forms);
        } catch (error) {
            toast.error("Error fetching pending forms: " + error.message);
            console.error("API Error:", error);
        }
    };

    const handleVerify = async (id) => {
        setIsVerifying(true);
        try {
            console.log("Verifying form with ID:", id);
            const updatedForm = pendingForms.find((form) => form._id === id);
            if (!updatedForm) {
                throw new Error("Form not found");
            }

            const hallticketNumber = updatedForm.hallticket_number;

            // Update unverified certificates with edited points if available
            const updatedCertificates = updatedForm.certificates.map((cert, index) => {
                if (!cert.verified) {
                    const editedPoint = editedPoints[id]?.[index];
                    return {
                        ...cert,
                        pointsAdded: editedPoint !== undefined ? editedPoint : cert.pointsAdded || 0,
                        verified: true,
                    };
                }
                return cert;
            });

            // Calculate total points from edited unverified certificates
            let totalPoints = 0;
            updatedCertificates.forEach((cert) => {
                if (cert.verified) {
                    totalPoints += Number(cert.pointsAdded) || 0;
                }
            });

            console.log("Updated Certificates:", updatedCertificates);
            console.log("Total Points Calculated:", totalPoints);

            // Send the entire form with updated certificates and points to the backend
            await axios.put(`http://localhost:5000/api/operator/verify/${id}`, {
                certificates: updatedCertificates,
                totalPoints: totalPoints,
            });

            toast.success("Form verified and points updated successfully!");
            setEditFormId(null);
            fetchPendingForms();
        } catch (error) {
            toast.error("Error verifying form: " + error.message);
            console.error("Verify Error:", error);
        }
        setIsVerifying(false);
    };


    const handlePointsChange = (formId, certIndex, value) => {
        const form = pendingForms.find((form) => form._id === formId);
        if (form && !form.certificates[certIndex].verified) { // Only allow editing unverified certificates
            setEditedPoints((prev) => ({
                ...prev,
                [formId]: {
                    ...prev[formId],
                    [certIndex]: Number(value), // Ensure the value is a number
                },
            }));
        }
    };

    const handleEdit = (id) => {
        setEditFormId(id);

        // Initialize editedPoints only for unverified certificates
        const form = pendingForms.find((form) => form._id === id);
        if (form) {
            const initialEditedPoints = {};
            form.certificates.forEach((cert, index) => {
                if (!cert.verified) {
                    initialEditedPoints[index] = cert.pointsAdded || 0;
                }
            });
            setEditedPoints((prev) => ({
                ...prev,
                [id]: initialEditedPoints,
            }));
        }
    };

    const saveEditedPoints = (formId) => {
        const updatedForm = pendingForms.find((form) => form._id === formId);
        const updatedCertificates = updatedForm.certificates.map((cert, index) => {
            if (!cert.verified) {
                return {
                    ...cert,
                    pointsAdded: editedPoints[formId]?.[index] || cert.pointsAdded,
                };
            }
            return cert;
        });

        // Update the local state with edited points
        setPendingForms((prevForms) =>
            prevForms.map((form) => {
                if (form._id === formId) {
                    return { ...form, certificates: updatedCertificates };
                }
                return form;
            })
        );

        toast.success("Points updated locally!");
        setEditFormId(null); // Exit edit mode
    };


    useEffect(() => {
        fetchPendingForms();
    }, []);

    useEffect(() => {
        if (success) {
            const timer = setTimeout(() => setSuccess(false), 3000);
            return () => clearTimeout(timer);
        }
    }, [success]);

    return (
        <div className="p-6 max-w-3xl mx-auto bg-white rounded-xl shadow-md">
            <h2 className="text-2xl font-semibold mb-4">Pending Forms</h2>
            {pendingForms.length === 0 ? (
                <p>No pending forms available.</p>
            ) : (
                pendingForms.map((form) => (
                    <div key={form._id} className="border p-4 mb-3 rounded">
                        <p><strong>Name:</strong> {form.student_name}</p>
                        <p><strong>Hallticket:</strong> {form.hallticket_number}</p>
                        <p><strong>Semester:</strong> {form.sem}</p>
                        <p><strong>Section:</strong> {form.section}</p>
                        <p><strong>Status:</strong> {form.status}</p>
                        <h4 className="text-lg font-semibold">Certificates:</h4>
                        {form.certificates.map((cert, index) => (
                            <div key={index} className="p-2 border-b">
                                <p>
                                    <strong>File URL:</strong>
                                    <a href={cert.fileUrl} target="_blank" rel="noopener noreferrer">{cert.fileUrl}</a>
                                </p>
                                <p><strong>Event Type:</strong> {cert.eventType}</p>
                                {editFormId === form._id && !cert.verified ? (
                                    <>
                                        <label>
                                            <strong>Points:</strong>
                                            <input
                                                type="number"
                                                value={editedPoints[form._id]?.[index] || cert.pointsAdded || 0}
                                                onChange={(e) => handlePointsChange(form._id, index, e.target.value)}
                                                className="ml-2 p-1 border rounded"
                                            />
                                        </label>
                                    </>
                                ) : (
                                    <p><strong>Points:</strong> {cert.pointsAdded}</p>
                                )}
                                <p style={{ color: cert.verified ? 'green' : 'red' }}>
                                    <strong>Verified:</strong> {cert.verified ? "Yes" : "No"}
                                </p>
                            </div>
                        ))}


                        {editFormId === form._id ? (
                            <>
                                <button
                                    onClick={() => saveEditedPoints(form._id)}
                                    style={{
                                        padding: '10px 10px',
                                        fontSize: '1rem',
                                        color: '#fff',
                                        backgroundColor: "#007bff",
                                        border: 'none',
                                        borderRadius: '4px',
                                        cursor: "pointer",
                                        width: '150px',
                                        margin: '10px',
                                        transition: "background-color 0.3s ease-in-out",
                                    }}
                                >
                                    Save
                                </button>
                                <button
                                    onClick={() => setEditFormId(null)}
                                    style={{
                                        padding: '10px 10px',
                                        fontSize: '1rem',
                                        color: '#fff',
                                        backgroundColor: "#007bff",
                                        border: 'none',
                                        borderRadius: '4px',
                                        cursor: "pointer",
                                        width: '150px',
                                        margin: '10px',
                                        transition: "background-color 0.3s ease-in-out",
                                    }}
                                >
                                    Cancel
                                </button>
                            </>
                        ) : (
                            <>
                                <button
                                    onClick={() => handleEdit(form._id)}
                                    className="bg-yellow-500 text-white p-2 mr-2"
                                    style={{
                                        padding: '10px 10px',
                                        fontSize: '1rem',
                                        color: '#fff',
                                        backgroundColor: "#007bff",
                                        border: 'none',
                                        borderRadius: '4px',
                                        cursor: "pointer",
                                        width: '150px',
                                        margin: '10px',
                                        transition: "background-color 0.3s ease-in-out",
                                    }}
                                >
                                    Edit
                                </button>
                                <button
                                    style={{
                                        padding: '10px 10px',
                                        fontSize: '1rem',
                                        color: '#fff',
                                        backgroundColor: isVerifying ? "#ff5733" : "#007bff",
                                        border: 'none',
                                        borderRadius: '4px',
                                        cursor: isVerifying ? "not-allowed" : "pointer",
                                        width: '150px',
                                        margin: '10px',
                                        transition: "background-color 0.3s ease-in-out",
                                        ...(isVerifying ? {} : { ":hover": { backgroundColor: "#0056b3" } }) // Hover effect
                                    }}
                                    type="submit"
                                    onClick={() => handleVerify(form._id)}
                                    disabled={isVerifying}
                                >
                                    {isVerifying ? (
                                        <span>
                                            <i className="fa fa-spinner fa-spin"></i> Verifying...
                                        </span>
                                    ) : "Verify"}
                                </button>

                            </>
                        )}
                    </div>
                ))
            )}
            <ToastContainer />
        </div>
    );
};

export default VerifyForms;