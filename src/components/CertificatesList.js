import React, { useEffect, useState } from 'react';
import axios from 'axios';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import '../App.css'; // Make sure spinner styles are included
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const CertificatesList = () => {
    const [certificates, setCertificates] = useState([]);
    const [loading, setLoading] = useState(true);
    const [expandedEvent, setExpandedEvent] = useState(null);
    const [eventSearch, setEventSearch] = useState('');
    const [regSearch, setRegSearch] = useState({});
    const [isDownloading, setIsDownloading] = useState(false);
    const [selectedDate, setSelectedDate] = useState('');

    const fetchCertificates = async () => {
        try {
            const response = await axios.get('http://localhost:5000/api/certificates/list');
            const validCertificates = response.data.filter(cert => cert.eventId !== null);
            setCertificates(validCertificates);
        } catch (error) {
            console.error('Error fetching certificates:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCertificates();
    }, []);

    const handleDelete = async () => {
        if (!selectedDate) return alert("Please select a date");

        const confirmDelete = window.confirm(`Are you sure you want to delete all events before ${selectedDate}?`);
        if (!confirmDelete) return;

        try {
            const response = await axios.delete('/api/certificates/delete-certificates', {
                data: { date: selectedDate },
            });
            toast.success(response.data.message || 'Deleted successfully');
            fetchCertificates();
        } catch (err) {
            console.error(err);
            alert('Error deleting certificates');
        }
    };

    const groupedCertificates = certificates.reduce((acc, cert) => {
        const { eventId } = cert;
        if (!eventId || !eventId._id) return acc;

        if (!acc[eventId._id]) {
            acc[eventId._id] = {
                eventName: eventId.eventName || 'Unnamed Event',
                eventDate: eventId.eventDate || 'N/A',
                certificates: []
            };
        }
        acc[eventId._id].certificates.push(cert);
        return acc;
    }, {});

    const handleDownloadAll = async (certs) => {
        setIsDownloading(true); // Show spinner
        const zip = new JSZip();

        for (const cert of certs) {
            if (!cert.cloudinaryUrl) continue;

            try {
                const response = await fetch(cert.cloudinaryUrl);
                const blob = await response.blob();
                zip.file(`${cert.name || 'certificate'}.jpg`, blob);
            } catch (err) {
                console.error(`Failed to download: ${cert.name}`, err);
            }
        }

        zip.generateAsync({ type: 'blob' }).then((zipBlob) => {
            saveAs(zipBlob, 'certificates.zip');
            setIsDownloading(false); // Hide spinner after done
        });
    };

    const toggleAccordion = (eventId) => {
        setExpandedEvent(prev => (prev === eventId ? null : eventId));
    };

    const handleRegSearchChange = (eventId, value) => {
        setRegSearch(prev => ({ ...prev, [eventId]: value }));
    };

    const filteredEvents = Object.entries(groupedCertificates)
        .filter(([_, group]) =>
            group.eventName.toLowerCase().includes(eventSearch.toLowerCase())
        )
        .sort((a, b) => {
            const dateA = new Date(a[1].eventDate);
            const dateB = new Date(b[1].eventDate);
            return dateB - dateA; // descending order
        });


    return (
        <div style={{ padding: '2rem' }}>
            <div
                style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '1.5rem',
                    flexWrap: 'wrap',
                    gap: '1rem',
                }}
            >
                <input
                    type="text"
                    placeholder="Search by Event Name"
                    value={eventSearch}
                    onChange={(e) => setEventSearch(e.target.value)}
                    style={{
                        padding: '0.5rem',
                        border: '1px solid #ccc',
                        borderRadius: '5px',
                        flexGrow: 1,
                        minWidth: '200px'
                    }}
                />
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
                    <input
                        type="date"
                        value={selectedDate}
                        onChange={(e) => setSelectedDate(e.target.value)}
                        style={{ padding: '0.5rem' }}
                    />
                    <button
                        style={{
                            backgroundColor: '#dc3545',
                            color: 'white',
                            padding: '0.5rem 1rem',
                            border: 'none',
                            borderRadius: '5px',
                            cursor: 'pointer',
                            whiteSpace: 'nowrap',
                        }}
                        onClick={handleDelete}
                    >
                        Delete Certificates Before Selected Date
                    </button>
                </div>
            </div>


            {loading ? (
                <div>Loading certificates...</div>
            ) : filteredEvents.length === 0 ? (
                <div>No events found.</div>
            ) : (
                filteredEvents.map(([eventId, group]) => {
                    const certificates = group.certificates;
                    const regSearchValue = regSearch[eventId] || '';
                    const filteredCerts = certificates.filter(cert =>
                        cert.regNo?.toLowerCase().includes(regSearchValue.toLowerCase())
                    );

                    return (
                        <div key={eventId} style={{ border: '1px solid #ddd', borderRadius: '8px', marginBottom: '2rem' }}>
                            <div
                                onClick={() => toggleAccordion(eventId)}
                                style={{
                                    background: '#f5f5f5',
                                    padding: '1rem',
                                    cursor: 'pointer',
                                    fontWeight: 'bold',
                                    borderBottom: expandedEvent === eventId ? '1px solid #ccc' : 'none'
                                }}
                            >
                                {group.eventName}
                            </div>

                            {expandedEvent === eventId && (
                                <div style={{ padding: '1rem' }}>
                                    <input
                                        type="text"
                                        placeholder="Search by Registration Number"
                                        value={regSearch[eventId] || ''}
                                        onChange={(e) => handleRegSearchChange(eventId, e.target.value)}
                                        style={{
                                            padding: '0.5rem',
                                            marginBottom: '1rem',
                                            width: '100%',
                                            maxWidth: '300px',
                                            borderRadius: '6px',
                                            border: '1px solid #ccc'
                                        }}
                                    />
                                    <button onClick={() => handleDownloadAll(filteredCerts)} disabled={isDownloading} style={{
                                        marginLeft: '1rem',
                                        padding: '0.5rem 1rem',
                                        borderRadius: '6px',
                                        background: '#ff5945',
                                        color: '#fff',
                                        border: 'none',
                                        cursor: 'pointer'
                                    }}>
                                        {isDownloading ? (
                                            <span className="spinner fade-in-pulse" />
                                        ) : (
                                            'Download All Certificates 📦'
                                        )}
                                    </button>

                                    {filteredCerts.length === 0 ? (
                                        <p style={{ marginTop: '1rem' }}>No matching certificates.</p>
                                    ) : (
                                        <div style={{ marginTop: '1.5rem', overflowX: 'auto' }}>
                                            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                                <thead>
                                                    <tr style={{ background: '#007bff', color: 'white' }}>
                                                        <th style={cellStyle}>S.No</th>
                                                        <th style={cellStyle}>Name</th>
                                                        <th style={cellStyle}>Reg No</th>
                                                        <th style={cellStyle}>Sem</th>
                                                        <th style={cellStyle}>Year</th>
                                                        <th style={cellStyle}>Actions</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {filteredCerts.map((cert, index) => {
                                                        const viewUrl = cert.cloudinaryUrl;
                                                        const downloadUrl = cert.cloudinaryUrl.replace('/upload/', '/upload/fl_attachment/');

                                                        return (
                                                            <tr key={cert._id}>
                                                                <td style={cellStyle}>{index + 1}</td>
                                                                <td style={cellStyle}>{cert.name}</td>
                                                                <td style={cellStyle}>{cert.regNo}</td>
                                                                <td style={cellStyle}>{cert.sem}</td>
                                                                <td style={cellStyle}>{cert.year}</td>
                                                                <td style={cellStyle}>
                                                                    {/* View Certificate */}
                                                                    <a
                                                                        href={viewUrl}
                                                                        target="_blank"
                                                                        rel="noopener noreferrer"
                                                                        title="View"
                                                                        style={{ marginRight: '1rem', color: '#007bff', textDecoration: 'none' }}
                                                                    >
                                                                        🔍
                                                                    </a>

                                                                    {/* Download Certificate */}
                                                                    <a
                                                                        href={downloadUrl}
                                                                        download={`${cert.name || 'certificate'}.jpg`}
                                                                        title="Download"
                                                                        style={{ color: 'green', textDecoration: 'none' }}
                                                                    >
                                                                        ⬇️
                                                                    </a>
                                                                </td>
                                                            </tr>
                                                        );
                                                    })}

                                                </tbody>
                                            </table>
                                        </div>
                                    )
                                    }
                                </div>
                            )
                            }
                        </div >
                    );
                })
            )}
        </div >
    );
};

const cellStyle = {
    padding: '0.75rem',
    textAlign: 'left',
    borderBottom: '1px solid #ddd'
};

export default CertificatesList;
