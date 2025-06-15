import React, { useState, useEffect } from "react";
import axios from "axios";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const UploadExcel = () => {
    const [file, setFile] = useState(null);
    const [message, setMessage] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [year, setYear] = useState("");
    const [academicYear, setAcademicYear] = useState("");
    const [previousUploads, setPreviousUploads] = useState([]);
    const [showUploads, setShowUploads] = useState(false);

    // Fetch previous uploads on component mount
    useEffect(() => {
        fetchUploads();
    }, []);

    const fetchUploads = async () => {
        try {
            const response = await axios.get("http://localhost:5000/api/students/uploads");
            setPreviousUploads(response.data);
        } catch (error) {
            console.error("Error fetching uploads:", error);
        }
    };

    const handleFileChange = (event) => {
        setFile(event.target.files[0]);
        setMessage("");
    };

    const checkDuplicateUpload = () => {
        return previousUploads.some(
            upload => upload.year === year && upload.academicYear === academicYear
        );
    };

    const handleUpload = async () => {
        if (!file || !year || !academicYear) {
            setMessage("Please fill all fields and select a file.");
            return;
        }

        // Check for duplicate upload
        if (checkDuplicateUpload()) {
            toast.warning(
                `Warning: A file for ${year} year and ${academicYear} academic year already exists.`,
                {
                    position: "top-right",
                    autoClose: 5000,
                    hideProgressBar: false,
                    closeOnClick: true,
                    pauseOnHover: true,
                    draggable: true,
                }
            );
            return;
        }

        setIsLoading(true);
        const formData = new FormData();
        formData.append("file", file);
        formData.append("year", year);
        formData.append("academicYear", academicYear);

        try {
            const response = await axios.post(
                "http://localhost:5000/api/students/upload",
                formData,
                {
                    headers: { "Content-Type": "multipart/form-data" },
                }
            );

            setMessage(response.data.message);

            // Clear the message after 5 seconds
            setTimeout(() => setMessage(""), 5000);

            // Fetch updated uploads
            await fetchUploads();

            // Reset form
            setFile(null);
            setYear("");
            setAcademicYear("");
            document.querySelector('input[type="file"]').value = "";
        } catch (error) {
            console.error("Upload error:", error);
            const errorMsg = error.response?.data?.message || "Error uploading file. Please try again.";
            setMessage(errorMsg);

            // Clear the error message after 5 seconds
            setTimeout(() => setMessage(""), 5000);
        } finally {
            setIsLoading(false);
        }

    };

    return (
        <div style={styles.container}>
            <ToastContainer position="top-right" autoClose={5000} />

            <div style={styles.header}>
                <h2 style={styles.heading}>Upload Student Records</h2>
                <button
                    onClick={() => setShowUploads(!showUploads)}
                    style={styles.toggleButton}
                >
                    {showUploads ? "Hide Upload History" : "View Upload History"}
                </button>
            </div>

            <div style={styles.formContainer}>
                <div style={styles.formGroup}>
                    <div style={styles.formRow}>
                        <label style={styles.label}>Year:</label>
                        <select
                            value={year}
                            onChange={(e) => setYear(e.target.value)}
                            style={styles.input}
                            disabled={isLoading}
                        >
                            <option value="">Select Year</option>
                            <option value="II - A">II - A</option>
                            <option value="II - B">II - B</option>
                            <option value="II - C">II - C</option>
                            <option value="II - D">II - D</option>
                            <option value="CSM">CSM</option>
                            <option value="III - A">III - A</option>
                            <option value="III - B">III - B</option>
                            <option value="III - C">III - C</option>
                            <option value="IV - A">IV - A</option>
                            <option value="IV - B">IV - B</option>
                            <option value="IV - C">IV - C</option>
                        </select>
                    </div>
                </div>

                <div style={styles.formGroup}>
                    <div style={styles.formRow}>
                        <label style={styles.label}>Academic Year:</label>
                        <input
                            type="text"
                            value={academicYear}
                            onChange={(e) => setAcademicYear(e.target.value)}
                            style={styles.input}
                            placeholder="e.g., 2025-2026"
                            disabled={isLoading}
                        />
                    </div>
                </div>
            </div>

            <div style={styles.uploadBox}>
                <div style={styles.buttonRow}>
                    <input
                        type="file"
                        accept=".xlsx, .xls"
                        onChange={handleFileChange}
                        style={styles.fileInputLabel}
                        disabled={isLoading}
                    />

                    <button
                        onClick={handleUpload}
                        style={styles.button}
                        disabled={isLoading || !file}
                    >
                        {isLoading ? (
                            <div style={styles.loading}>
                                <span>Uploading...</span>
                                <div style={styles.spinner}></div>
                            </div>
                        ) : (
                            "Upload"
                        )}
                    </button>

                    {file && (
                        <div style={styles.fileNameContainer}>
                            <span style={styles.fileName}>Selected: {file.name}</span>
                        </div>
                    )}
                </div>
            </div>
            {message && (
                <p style={message.includes("Error") ? styles.errorMessage : styles.successMessage}>
                    {message}
                </p>
            )}

            {showUploads && previousUploads.length > 0 && (
                <div style={styles.uploadsContainer}>
                    <h3 style={styles.subHeading}>Upload History</h3>
                    <div style={styles.tableContainer}>
                        <table style={styles.table}>
                            <thead>
                                <tr>
                                    <th style={styles.th}>Year</th>
                                    <th style={styles.th}>Academic Year</th>
                                    <th style={styles.th}>File Name</th>
                                    <th style={styles.th}>Uploaded At</th>
                                </tr>
                            </thead>
                            <tbody>
                                {previousUploads.map((upload, index) => (
                                    <tr key={index}>
                                        <td style={styles.td}>{upload.year}</td>
                                        <td style={styles.td}>{upload.academicYear}</td>
                                        <td style={styles.td}>{upload.fileName}</td>
                                        <td style={styles.td}>
                                            {new Date(upload.uploadedAt).toLocaleString()}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
};

// Updated styles
const styles = {
    container: {
        maxWidth: "800px",
        margin: "50px auto",
        padding: "20px",
        borderRadius: "8px",
        backgroundColor: "#f9f9f9",
        boxShadow: "0 4px 8px rgba(0, 0, 0, 0.1)",
    },
    header: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: "20px",
    },
    heading: {
        color: "#333",
        margin: 0,
    },
    toggleButton: {
        padding: "8px 16px",
        backgroundColor: "#6c757d",
        color: "white",
        border: "none",
        borderRadius: "4px",
        cursor: "pointer",
        transition: "background-color 0.3s ease",
        ":hover": {
            backgroundColor: "#5a6268",
        },
    },
    formContainer: {
        backgroundColor: "white",
        padding: "20px",
        borderRadius: "8px",
        boxShadow: "0 2px 4px rgba(0, 0, 0, 0.05)",
    },
    formGroup: {
        marginBottom: "15px",
    },
    formRow: {
        display: "flex",
        alignItems: "center",
        gap: "10px",
        marginBottom: "15px",
    },
    label: {
        fontWeight: "500",
        color: "#495057",
        minWidth: "200px", // Adjust this value as needed
    },
    input: {
        flex: 1,
        padding: "10px",
        borderRadius: "4px",
        border: "1px solid #ced4da",
        fontSize: "16px",
        minWidth: "200px", // Ensures inputs don't get too narrow
    },
    uploadBox: {
        margin: "20px 50px",
    },
    buttonRow: {
        display: "flex",
        gap: "15px",
        alignItems: "center",
        flexWrap: "wrap", // Allows wrapping on small screens
    },
    fileInputLabel: {
        padding: "10px 20px",
        backgroundColor: "#007bff",
        color: "#fff",
        borderRadius: "4px",
        cursor: "pointer",
        transition: "background-color 0.3s",
        textAlign: "center",
        whiteSpace: "nowrap",
        ":hover": {
            backgroundColor: "#0069d9",
        },
    },
    button: {
        padding: "10px 20px",
        backgroundColor: "#28a745",
        color: "#fff",
        border: "none",
        borderRadius: "4px",
        cursor: "pointer",
        transition: "background-color 0.3s",
        whiteSpace: "nowrap",
        ":hover": {
            backgroundColor: "#218838",
        },
        ":disabled": {
            backgroundColor: "#cccccc",
            cursor: "not-allowed",
        },
    },
    fileNameContainer: {
        flex: 1,
        minWidth: "200px", // Minimum width to prevent squeezing
    },
    fileName: {
        color: "#555",
        fontSize: "14px",
        whiteSpace: "nowrap",
        overflow: "hidden",
        textOverflow: "ellipsis",
        maxWidth: "300px", // Adjust as needed
        display: "inline-block",
    },
    loading: {
        display: "flex",
        alignItems: "center",
        gap: "10px",
    },
    spinner: {
        border: "3px solid rgba(255, 255, 255, 0.3)",
        borderTop: "3px solid #fff",
        borderRadius: "50%",
        width: "20px",
        height: "20px",
        animation: "spin 1s linear infinite",
    },
    successMessage: {
        marginTop: "20px",
        color: "#28a745",
        textAlign: "center",
        padding: "10px",
        backgroundColor: "#e8f5e9",
        borderRadius: "4px",
    },
    errorMessage: {
        marginTop: "20px",
        color: "#dc3545",
        textAlign: "center",
        padding: "10px",
        backgroundColor: "#f8d7da",
        borderRadius: "4px",
    },
    uploadsContainer: {
        marginTop: "30px",
        backgroundColor: "white",
        padding: "20px",
        borderRadius: "8px",
        boxShadow: "0 2px 4px rgba(0, 0, 0, 0.05)",
    },
    subHeading: {
        color: "#495057",
        marginBottom: "15px",
    },
    tableContainer: {
        overflowX: "auto",
    },
    table: {
        width: "100%",
        borderCollapse: "collapse",
    },
    th: {
        backgroundColor: "#f8f9fa",
        color: "#495057",
        padding: "12px",
        textAlign: "left",
        borderBottom: "1px solid #dee2e6",
    },
    td: {
        padding: "12px",
        borderBottom: "1px solid #dee2e6",
        color: "#495057",
    },
    "@keyframes spin": {
        "0%": { transform: "rotate(0deg)" },
        "100%": { transform: "rotate(360deg)" },
    },
};

export default UploadExcel;
/*
import React, { useState, useEffect } from "react";
import axios from "axios";

const UploadExcel = () => {
    const [file, setFile] = useState(null);
    const [message, setMessage] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [year, setYear] = useState("");

    const [academicYear, setAcademicYear] = useState("");
    const [previousUploads, setPreviousUploads] = useState([]);

    // Fetch previous uploads on component mount
    useEffect(() => {
        const fetchUploads = async () => {
            try {
                const response = await axios.get("http://localhost:5000/api/students/uploads");
                setPreviousUploads(response.data);
            } catch (error) {
                console.error("Error fetching uploads:", error);
            }
        };
        fetchUploads();
    }, []);

    const handleFileChange = (event) => {
        setFile(event.target.files[0]);
        setMessage("");
    };

    const handleUpload = async () => {
        if (!file || !year || !academicYear) {
            setMessage("Please fill all fields and select a file.");
            return;
        }

        setIsLoading(true);
        const formData = new FormData();
        formData.append("file", file);
        formData.append("year", year);
        formData.append("academicYear", academicYear);

        try {
            const response = await axios.post("http://localhost:5000/api/students/upload", formData, {
                headers: { "Content-Type": "multipart/form-data" },
            });

            setMessage(response.data.message);
            // Fetch updated uploads after successful upload
            const uploadsResponse = await axios.get("http://localhost:5000/api/students/uploads");
            setPreviousUploads(uploadsResponse.data);

            // Reset form
            setFile(null);
            setYear("");
            setAcademicYear("");
            document.querySelector('input[type="file"]').value = ""; // Clear file input
        } catch (error) {
            console.error("Upload error:", error);
            setMessage(error.response?.data?.message || "Error uploading file. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div style={styles.container}>
            <h2 style={styles.heading}>Upload Student Records</h2>

            <div style={styles.formGroup}>
                <label style={styles.label}>
                    Year (I, II, III, IV):
                    <select
                        value={year}
                        onChange={(e) => setYear(e.target.value)}
                        style={styles.input}
                        disabled={isLoading}
                    >
                        <option value="">Select Year</option>
                        <option value="II - A">II- A</option>
                        <option value="II - B">II - B</option>
                        <option value="II - C">II - C</option>
                        <option value="II - D">II- D</option>
                        <option value="CSM">CSM</option>
                    </select>
                </label>
            </div>

            <div style={styles.formGroup}>
                <label style={styles.label}>
                    Academic Year (e.g., 2025-2026):
                    <input
                        type="text"
                        value={academicYear}
                        onChange={(e) => setAcademicYear(e.target.value)}
                        style={styles.input}
                        placeholder="e.g., 2025-2026"
                        disabled={isLoading}
                    />
                </label>
            </div>

            <div style={styles.uploadBox}>
                <label style={styles.fileInputLabel}>
                    Choose Excel File
                    <input
                        type="file"
                        accept=".xlsx, .xls"
                        onChange={handleFileChange}
                        style={styles.fileInput}
                        disabled={isLoading}
                    />
                </label>
                {file && <p style={styles.fileName}>Selected File: {file.name}</p>}

                <button
                    onClick={handleUpload}
                    style={styles.button}
                    disabled={isLoading}
                >
                    {isLoading ? (
                        <div style={styles.loading}>
                            <span>Uploading...</span>
                            <div style={styles.spinner}></div>
                        </div>
                    ) : (
                        "Upload"
                    )}
                </button>
            </div>

            {message && <p style={message.includes("Error") ? styles.errorMessage : styles.successMessage}>{message}</p>}

            {previousUploads.length > 0 && (
                <div style={styles.uploadsContainer}>
                    <h3 style={styles.subHeading}>Previously Uploaded Records</h3>
                    <table style={styles.table}>
                        <thead>
                            <tr>
                                <th style={styles.th}>Year</th>
                                <th style={styles.th}>Academic Year</th>
                                <th style={styles.th}>File Name</th>
                                <th style={styles.th}>Uploaded At</th>
                            </tr>
                        </thead>
                        <tbody>
                            {previousUploads.map((upload, index) => (
                                <tr key={index}>
                                    <td style={styles.td}>{upload.year}</td>
                                    <td style={styles.td}>{upload.academicYear}</td>
                                    <td style={styles.td}>{upload.fileName}</td>
                                    <td style={styles.td}>
                                        {new Date(upload.uploadedAt).toLocaleString()}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

// Updated styles
const styles = {
    container: {
        maxWidth: "800px",
        margin: "50px auto",
        padding: "20px",
        border: "1px solid #ccc",
        borderRadius: "8px",
        backgroundColor: "#f9f9f9",
        boxShadow: "0 4px 8px rgba(0, 0, 0, 0.1)",
    },
    heading: {
        marginBottom: "20px",
        color: "#333",
        textAlign: "center",
    },
    subHeading: {
        margin: "20px 0 10px",
        color: "#444",
    },
    formGroup: {
        marginBottom: "15px",
    },
    label: {
        display: "block",
        marginBottom: "5px",
        fontWeight: "500",
    },
    input: {
        width: "100%",
        padding: "8px",
        borderRadius: "4px",
        border: "1px solid #ddd",
        boxSizing: "border-box",
    },
    uploadBox: {
        display: "flex",
        flexDirection: "column",
        gap: "15px",
        alignItems: "center",
        margin: "20px 0",
    },
    fileInputLabel: {
        padding: "10px 20px",
        backgroundColor: "#007bff",
        color: "#fff",
        borderRadius: "4px",
        cursor: "pointer",
        transition: "background-color 0.3s ease",
        ":hover": {
            backgroundColor: "#0056b3",
        },
    },
    fileInput: {
        display: "none",
    },
    fileName: {
        marginTop: "10px",
        color: "#555",
    },
    button: {
        padding: "10px 20px",
        backgroundColor: "#28a745",
        color: "#fff",
        border: "none",
        borderRadius: "4px",
        cursor: "pointer",
        transition: "background-color 0.3s ease",
        ":hover": {
            backgroundColor: "#218838",
        },
    },
    loading: {
        display: "flex",
        alignItems: "center",
        gap: "10px",
    },
    spinner: {
        border: "3px solid rgba(255, 255, 255, 0.3)",
        borderTop: "3px solid #fff",
        borderRadius: "50%",
        width: "20px",
        height: "20px",
        animation: "spin 1s linear infinite",
    },
    successMessage: {
        marginTop: "20px",
        color: "#28a745",
        textAlign: "center",
    },
    errorMessage: {
        marginTop: "20px",
        color: "#dc3545",
        textAlign: "center",
    },
    uploadsContainer: {
        marginTop: "30px",
        overflowX: "auto",
    },
    table: {
        width: "100%",
        borderCollapse: "collapse",
        marginTop: "10px",
    },
    th: {
        backgroundColor: "#007bff",
        color: "white",
        padding: "10px",
        textAlign: "left",
    },
    td: {
        padding: "10px",
        borderBottom: "1px solid #ddd",
    },
    "@keyframes spin": {
        "0%": { transform: "rotate(0deg)" },
        "100%": { transform: "rotate(360deg)" },
    },
};

export default UploadExcel;
*/
/*
import React, { useState } from "react";
import axios from "axios";

const UploadExcel = () => {
    const [file, setFile] = useState(null);
    const [message, setMessage] = useState("");
    const [isLoading, setIsLoading] = useState(false); // Loading state

    const handleFileChange = (event) => {
        setFile(event.target.files[0]);
        setMessage(""); // Clear any previous messages
    };

    const handleUpload = async () => {
        if (!file) {
            setMessage("Please select a file first.");
            return;
        }

        setIsLoading(true); // Show loading spinner
        const formData = new FormData();
        formData.append("file", file);

        try {
            const response = await axios.post("http://localhost:5000/api/students/upload", formData, {
                headers: { "Content-Type": "multipart/form-data" },
            });

            setMessage(response.data.message); // Success message
        } catch (error) {
            console.error("Upload error:", error);
            setMessage("Error uploading file. Please try again."); // Error message
        } finally {
            setIsLoading(false); // Hide loading spinner
        }
    };

    return (
        <div style={styles.container}>
            <h2 style={styles.heading}>Upload Student Records</h2>
            <div style={styles.uploadBox}>
                <label style={styles.fileInputLabel}>
                    Choose Excel File
                    <input
                        type="file"
                        accept=".xlsx, .xls"
                        onChange={handleFileChange}
                        style={styles.fileInput}
                        disabled={isLoading}
                    />
                </label>
                {file && <p style={styles.fileName}>Selected File: {file.name}</p>}
                <button
                    onClick={handleUpload}
                    style={styles.button}
                    disabled={isLoading}
                >
                    {isLoading ? (
                        <div style={styles.loading}>
                            <span>Uploading...</span>
                            <div style={styles.spinner}></div>
                        </div>
                    ) : (
                        "Upload"
                    )}
                </button>
            </div>
            {message && <p style={styles.message}>{message}</p>}
        </div>
    );
};

export default UploadExcel;

// Styles
const styles = {
    container: {
        maxWidth: "500px",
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
    },
    uploadBox: {
        display: "flex",
        flexDirection: "column",
        gap: "15px",
        alignItems: "center",
    },
    fileInputLabel: {
        padding: "10px 20px",
        backgroundColor: "#007bff",
        color: "#fff",
        borderRadius: "4px",
        cursor: "pointer",
        transition: "background-color 0.3s ease",
    },
    fileInputLabelHover: {
        backgroundColor: "#0056b3",
    },
    fileInput: {
        display: "none", // Hide the default file input
    },
    fileName: {
        marginTop: "10px",
        color: "#555",
    },
    button: {
        padding: "10px 20px",
        backgroundColor: "#28a745",
        color: "#fff",
        border: "none",
        borderRadius: "4px",
        cursor: "pointer",
        transition: "background-color 0.3s ease",
    },
    buttonHover: {
        backgroundColor: "#218838",
    },
    loading: {
        display: "flex",
        alignItems: "center",
        gap: "10px",
    },
    spinner: {
        border: "3px solid rgba(255, 255, 255, 0.3)",
        borderTop: "3px solid #fff",
        borderRadius: "50%",
        width: "20px",
        height: "20px",
        animation: "spin 1s linear infinite",
    },
    message: {
        marginTop: "20px",
        color: "#333",
    },
    "@keyframes spin": {
        "0%": { transform: "rotate(0deg)" },
        "100%": { transform: "rotate(360deg)" },
    },
};
*/