import React, { useState, useEffect } from "react";
import axios from "axios";

const HistoryPage = () => {
    const [uploads, setUploads] = useState([]);

    useEffect(() => {
        const fetchUploads = async () => {
            try {
                const response = await axios.get("http://localhost:5000/api/uploads");
                setUploads(response.data);
            } catch (error) {
                console.error("Error fetching history", error);
            }
        };
        fetchUploads();
    }, []);

    return (
        <div className="history-container">
            <h2>Upload History</h2>
            <ul>
                {uploads.map((upload) => (
                    <li key={upload._id}>{upload.fileName} - {new Date(upload.uploadedAt).toLocaleString()}</li>
                ))}
            </ul>
        </div>
    );
};

export default HistoryPage;
