import React, { useState, useEffect } from "react";
import axios from "axios";

const CertificatePage = () => {
    const [certificates, setCertificates] = useState([]);
    const [search, setSearch] = useState("");

    useEffect(() => {
        const fetchCertificates = async () => {
            try {
                const response = await axios.get("http://localhost:5000/api/certificates");
                setCertificates(response.data);
            } catch (error) {
                console.error("Error fetching certificates", error);
            }
        };
        fetchCertificates();
    }, []);

    return (
        <div className="certificate-container">
            <h2>Certificates</h2>
            <input
                type="text"
                placeholder="Search by name or hall ticket number..."
                onChange={(e) => setSearch(e.target.value)}
            />
            <ul>
                {certificates
                    .filter((cert) => cert.name.includes(search) || cert.hallTicketNumber.includes(search))
                    .map((cert) => (
                        <li key={cert.uniqueId}>
                            {cert.name} - {cert.hallTicketNumber}
                            <a href={cert.qrCode} target="_blank" rel="noopener noreferrer">QR</a>
                            <button onClick={() => window.open(`/verify/${cert.uniqueId}`)}>Verify</button>
                        </li>
                    ))}
            </ul>
        </div>
    );
};

export default CertificatePage;
