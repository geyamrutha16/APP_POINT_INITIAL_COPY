import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";

const VerifyPage = () => {
    const { id } = useParams();
    const [certificate, setCertificate] = useState(null);

    useEffect(() => {
        const fetchCertificate = async () => {
            try {
                const response = await axios.get(`http://localhost:5000/api/certificates/${id}`);
                setCertificate(response.data);
            } catch (error) {
                console.error("Error verifying certificate", error);
            }
        };
        fetchCertificate();
    }, [id]);

    return (
        <div className="verify-container">
            <h2>Certificate Verification</h2>
            {certificate ? (
                <div>
                    <p><strong>Name:</strong> {certificate.name}</p>
                    <p><strong>Hall Ticket:</strong> {certificate.hallTicketNumber}</p>
                    <p><strong>Status:</strong> {certificate.status}</p>
                </div>
            ) : (
                <p>Invalid Certificate</p>
            )}
        </div>
    );
};

export default VerifyPage;
