import React, { useState } from 'react';
import axios from 'axios';

const ExcelUpload = () => {
    const [eventName, setEventName] = useState('');
    const [eventDate, setEventDate] = useState('');
    const [file, setFile] = useState(null);
    const [isLoading, setIsLoading] = useState(false); // Loading state

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!eventName || !eventDate || !file) {
            alert('Please fill all fields and select a file.');
            return;
        }

        setIsLoading(true); // Show loading spinner
        const formData = new FormData();
        formData.append('eventName', eventName);
        formData.append('eventDate', eventDate);
        formData.append('file', file);

        try {
            await axios.post('http://localhost:5000/api/events/upload', formData);
            alert('File uploaded successfully');
            setEventName('');
            setEventDate('');
            setFile(null);
        } catch (error) {
            console.error('Error uploading file:', error);
            alert('Failed to upload file.');
        } finally {
            setIsLoading(false); // Hide loading spinner
        }
    };

    return (
        <div style={styles.container}>
            <h2 style={styles.heading}>Upload Event Data</h2>
            <form onSubmit={handleSubmit} style={styles.form}>
                <div style={styles.formGroup}>
                    <label style={styles.label}>Event Name</label>
                    <input
                        type="text"
                        placeholder="Enter event name"
                        value={eventName}
                        onChange={(e) => setEventName(e.target.value)}
                        style={styles.input}
                        required
                    />
                </div>

                <div style={styles.formGroup}>
                    <label style={styles.label}>Event Date</label>
                    <input
                        type="date"
                        value={eventDate}
                        onChange={(e) => setEventDate(e.target.value)}
                        style={styles.input}
                        required
                    />
                </div>

                <div style={styles.formGroup}>
                    <label style={styles.label}>Upload Excel File</label>
                    <input
                        type="file"
                        onChange={(e) => setFile(e.target.files[0])}
                        style={styles.fileInput}
                        accept=".xlsx, .xls"
                        required
                    />
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', width: '100%' }}>
                    <button
                        style={{
                            padding: '10px 10px',
                            fontSize: '1rem',
                            color: '#fff',
                            backgroundColor: isLoading ? "#ff5733" : "#007bff",
                            border: 'none',
                            borderRadius: '4px',
                            cursor: isLoading ? "not-allowed" : "pointer",
                            width: '150px',
                            marginTop: '10px',
                            transition: "background-color 0.1s ease-in-out",
                            ...(isLoading ? {} : { ":hover": { backgroundColor: "#0056b3" } }) // Hover effect
                        }}
                        type="submit"
                        onClick={handleSubmit}
                        disabled={isLoading}
                    >
                        {isLoading ? (
                            <span>
                                <i className="fa fa-spinner fa-spin"></i> Uploading ...
                            </span>
                        ) : "Upload"}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default ExcelUpload;

// Styles
const styles = {
    container: {
        maxWidth: '500px',
        margin: '50px auto',
        padding: '20px',
        border: '1px solid #ccc',
        borderRadius: '8px',
        backgroundColor: '#f9f9f9',
        boxShadow: '0 4px 8px rgba(0, 0, 0, 0.1)',
    },
    heading: {
        textAlign: 'center',
        marginBottom: '20px',
        color: '#333',
    },
    form: {
        display: 'flex',
        flexDirection: 'column',
        gap: '15px',
    },
    formGroup: {
        display: 'flex',
        flexDirection: 'column',
        gap: '5px',
    },
    label: {
        fontWeight: 'bold',
        color: '#555',
    },
    input: {
        padding: '10px',
        fontSize: '16px',
        borderRadius: '4px',
        border: '1px solid #ccc',
        outline: 'none',
    },
    fileInput: {
        padding: '10px',
        fontSize: '16px',
    },
    button: {
        padding: '10px',
        fontSize: '16px',
        backgroundColor: '#007bff',
        color: '#fff',
        border: 'none',
        borderRadius: '4px',
        cursor: 'pointer',
        transition: 'background-color 0.3s ease',
    },
    loading: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '10px',
    },
    spinner: {
        border: '3px solid rgba(255, 255, 255, 0.3)',
        borderTop: '3px solid #fff',
        borderRadius: '50%',
        width: '20px',
        height: '20px',
        animation: 'spin 1s linear infinite',
    },
    '@keyframes spin': {
        '0%': { transform: 'rotate(0deg)' },
        '100%': { transform: 'rotate(360deg)' },
    },
};