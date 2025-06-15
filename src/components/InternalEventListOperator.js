import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import '../App.css';

const InternalEventsListOperator = () => {
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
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

    const toggleEvent = (id) => {
        if (expandedEvent === id) {
            setExpandedEvent(null);
        } else {
            setExpandedEvent(id);
        }
    };

    return (
        <div style={{ padding: '2rem' }}>
            <h2>Uploaded Internal Events</h2>

            {loading ? (
                <div className="spinner"></div>
            ) : events.length === 0 ? (
                <div
                    className="fade-in-pulse"
                    style={{
                        textAlign: 'center',
                        marginTop: '3rem',
                        fontSize: '1.2rem',
                        color: '#666'
                    }}
                >
                    No events uploaded yet.
                </div>
            ) : (
                <div style={{ maxWidth: '900px', border: '1px solid #ddd', borderRadius: '8px' }}>
                    {events.map((event) => (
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
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                    <p style={{ margin: 0 }}>
                                        <strong>Status:</strong>{' '}
                                        <span style={{ color: event.status === 'pending' ? 'orange' : 'green' }}>
                                            {event.status}
                                        </span>
                                    </p>
                                    <span style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>
                                        {expandedEvent === event._id ? '−' : '+'}
                                    </span>
                                </div>

                            </div>

                            {expandedEvent === event._id && (
                                <div style={{ padding: '1rem', backgroundColor: '#fff' }}>
                                    <p><strong>Date:</strong> {new Date(event.eventDate).toLocaleDateString()}</p>
                                    <p><strong>Points:</strong> {event.points}</p>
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

export default InternalEventsListOperator;

/*
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import '../App.css';

const InternalEventsListOperator = () => {
    const [events, setEvents] = useState([]);
    const [deleteDate, setDeleteDate] = useState('');
    const [loading, setLoading] = useState(true); // Add this

    const fetchEvents = () => {
        setLoading(true);
        axios.get('http://localhost:5000/api/internal-events')
            .then((res) => setEvents(res.data))
            .catch((err) => console.error('Error fetching internal events:', err))
            .finally(() => setLoading(false)); // Set loading to false after fetch
    };


    useEffect(() => {
        fetchEvents();
    }, []);

    return (
        <div style={{ padding: '2rem' }}>


            <h2>Uploaded Internal Events</h2>

            {loading ? (
                <div className="spinner"></div>
            ) : events.length === 0 ? (
                <div
                    className="fade-in-pulse"
                    style={{
                        textAlign: 'center',
                        marginTop: '3rem',
                        fontSize: '1.2rem',
                        color: '#666'
                    }}
                >
                    No events uploaded yet.
                </div>
            ) : (
                events.map((event) => (
                    <div key={event._id} style={{ border: '1px solid #ccc', marginBottom: '1rem', padding: '1rem', borderRadius: '8px' }}>
                        <h3>{event.eventName}</h3>
                        <p><strong>Date:</strong> {new Date(event.eventDate).toLocaleDateString()}</p>
                        <p><strong>Points:</strong> {event.points}</p>
                        <p><strong>Status:</strong> <span style={{ color: event.status === 'pending' ? 'orange' : 'green' }}>{event.status}</span></p>
                        {/* // For downloads
                        <a
                            href={`http://localhost:5000/uploads/${event.participationListPath}`}  // Changed from participationList to participationListPath
                            target="_blank"
                            rel="noopener noreferrer"
                            download
                        >
                            Download
                        </a>

// For images
                        <img
                            src={`http://localhost:5000/uploads/${event.certificateTemplatePath}`}  // Changed from certificateTemplate to certificateTemplatePath
                            alt="Certificate Template"
                            style={{ width: '300px', marginTop: '0.5rem' }}
                        />
            *//*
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

{event.status === 'pending'}
</div>
))
)}

<ToastContainer position="top-right" autoClose={3000} />
</div>
)
};

export default InternalEventsListOperator;
*/