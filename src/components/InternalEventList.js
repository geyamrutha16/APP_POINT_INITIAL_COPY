import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import '../App.css';

const InternalEventsList = () => {
    const [events, setEvents] = useState([]);
    const [deleteDate, setDeleteDate] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(true);
    const [loadingId, setLoadingId] = useState(null);
    const [deleting, setDeleting] = useState(false);
    const [expandedEvent, setExpandedEvent] = useState(null);

    const fetchEvents = () => {
        setLoading(true);
        axios.get('http://localhost:5000/api/internal-events')
            .then((res) => setEvents(res.data))
            .catch((err) => console.error('Error fetching internal events:', err))
            .finally(() => setLoading(false));
    };

    useEffect(() => {
        fetchEvents();
    }, []);

    const handleDeleteByDate = async () => {
        if (!deleteDate) {
            alert("Please select a date before deleting.");
            return;
        }

        const confirmDelete = window.confirm(`Are you sure you want to delete all events before ${deleteDate}?`);
        if (!confirmDelete) return;
        setDeleting(true);

        try {
            const response = await fetch('http://localhost:5000/api/internal-events/deleteBeforeDate', {
                method: "DELETE",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ deleteDate }),
            });

            const data = await response.json();

            if (response.ok) {
                setEvents(prev => prev.filter(event => new Date(event.eventDate) >= new Date(deleteDate)));
                toast.success(`${data.deletedCount} event(s) deleted successfully`);
            } else {
                toast.error(data.message || "Failed to delete events");
            }
        } catch (error) {
            console.error("Error deleting events:", error);
            alert("Error deleting events. Please try again.");
        }
        setDeleteDate('');
        setDeleting(false);
    };

    const handleVerify = async (id) => {
        setLoadingId(id);
        try {
            await axios.patch(`http://localhost:5000/api/internal-events/${id}/verify`);
            alert('Certificates generated and status updated to verified.');
            fetchEvents(); // Refresh the list
        } catch (err) {
            console.error('Error verifying event:', err);
            alert('Failed to verify event.');
        }
        setLoadingId(null);
    };

    const toggleEvent = (id) => {
        if (expandedEvent === id) {
            setExpandedEvent(null);
        } else {
            setExpandedEvent(id);
        }
    };

    // Filter events by search
    const filteredEvents = events.filter((event) =>
        event.eventName.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div style={{ padding: '2rem' }}>
            {/* Search and Delete Panel */}
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
                <input
                    type="text"
                    placeholder="Search by event name"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    style={{
                        padding: '8px',
                        borderRadius: '5px',
                        border: '1px solid #ccc',
                        flexGrow: 1,
                        width: '200px'
                    }}
                />

                <div>
                    <input
                        type="date"
                        value={deleteDate}
                        onChange={(e) => setDeleteDate(e.target.value)}
                        style={{ marginRight: '10px', padding: '5px' }}
                    />
                    <button
                        onClick={handleDeleteByDate}
                        disabled={deleting}
                        style={{
                            padding: '10px 20px',
                            backgroundColor: deleting ? '#a71d2a' : '#dc3545',
                            color: '#fff',
                            border: 'none',
                            borderRadius: '5px',
                            cursor: deleting ? 'not-allowed' : 'pointer',
                        }}
                    >
                        {deleting && <div className="spinner"></div>}
                        {deleting ? 'Deleting...' : 'Delete Events Before Selected Date'}
                    </button>
                </div>
            </div>

            {/* Spinner */}
            {loading ? (
                <div className="spinner"></div>
            ) : filteredEvents.length === 0 ? (
                <div
                    className="fade-in-pulse"
                    style={{
                        textAlign: 'center',
                        marginTop: '3rem',
                        fontSize: '1.2rem',
                        color: '#666'
                    }}
                >
                    No events found.
                </div>
            ) : (
                <div style={{ maxWidth: '900px', border: '1px solid #ddd', borderRadius: '8px' }}>
                    {filteredEvents.map((event) => (
                        <div key={event._id} style={{
                            border: '1px solid #ccc',
                            margin: '1rem',
                            borderRadius: '8px',
                            overflow: 'hidden'
                        }}>
                            <div
                                onClick={() => toggleEvent(event._id)}
                                style={{
                                    backgroundColor: '#f5f5f5',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    padding: '1rem',
                                    fontWeight: 'bold',
                                    borderBottom: expandedEvent === event._id ? '1px solid #ccc' : 'none'
                                }}
                            >
                                <h6 style={{ margin: 0 }}>{event.eventName}</h6>

                                {event.status === 'pending' ? (
                                    loadingId === event._id ? (
                                        <div className="spinner fade-in-pulse" style={{ marginRight: '1rem' }}></div>
                                    ) : (
                                        <button
                                            onClick={() => handleVerify(event._id)}
                                            style={{
                                                padding: '10px 20px',
                                                backgroundColor: '#28a745',
                                                color: '#fff',
                                                border: 'none',
                                                borderRadius: '5px',
                                                cursor: 'pointer'
                                            }}
                                        >
                                            Generate Certificates
                                        </button>
                                    )
                                ) : (
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                        <p style={{ margin: 0, fontWeight: 'bold', color: 'green' }}>
                                            Status: {event.status.charAt(0).toUpperCase() + event.status.slice(1)}
                                        </p>
                                        <span style={{ fontSize: '1rem', lineHeight: '1' }}>
                                            {expandedEvent === event._id ? '−' : '+'}
                                        </span>
                                    </div>
                                )}
                            </div>

                            {expandedEvent === event._id && (
                                <div style={{ padding: '1rem', backgroundColor: '#fff' }}>
                                    <p><strong>Date:</strong> {new Date(event.eventDate).toLocaleDateString()}</p>
                                    <p><strong>Points:</strong> {event.points}</p>
                                    <p><strong>Status:</strong> <span style={{ color: event.status === 'pending' ? 'orange' : 'green' }}>{event.status}</span></p>

                                    <p>
                                        📄 <strong>Participation List:</strong>{' '}
                                        <a
                                            href={`http://localhost:5000/uploads/${event.participationListPath}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            download
                                        >
                                            View
                                        </a>
                                    </p>

                                    <p>
                                        🖼️ <strong>Certificate Template:</strong><br />
                                        <img
                                            src={`http://localhost:5000/uploads/${event.certificateTemplatePath}`}
                                            alt="Certificate Template"
                                            style={{ width: '300px', marginTop: '0.5rem' }}
                                        />
                                    </p>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}

            <ToastContainer position="top-right" autoClose={3000} />
        </div>
    );
};

export default InternalEventsList;