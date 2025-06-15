import React, { useState, useEffect } from 'react';
import axios from 'axios';

const ParticipationListDashboardOperator = () => {
    const [events, setEvents] = useState([]);

    useEffect(() => {
        axios.get('http://localhost:5000/api/events')
            .then(response => {
                // Sort events by dateUploaded in descending order (most recent first)
                const sortedEvents = response.data.sort((a, b) => new Date(b.dateUploaded) - new Date(a.dateUploaded));
                setEvents(sortedEvents);
            })
            .catch(error => console.error('Error fetching events:', error));
    }, []);


    const capitalize = (str) => {
        return str.charAt(0).toUpperCase() + str.slice(1);
    };

    return (
        <>
            <style>{`
                .dashboard {
                    padding: 2.5rem;
                    font-family: Arial, sans-serif;
                    min-height: 100vh;
                    background: linear-gradient(to bottom right, #f3f4f6, #e5e7eb);
                }

                .dashboard h2 {
                    font-size: 2.5rem;
                    font-weight: 800;
                    margin-bottom: 2rem;
                    text-align: center;
                    color: #1f2937;
                }

                .event-card {
                    margin-bottom: 1.25rem;
                    padding: 1.25rem;
                    background-color: #ffffff;
                    border-radius: 1rem;
                    box-shadow: 0 8px 16px rgba(0, 0, 0, 0.1);
                    transition: transform 0.3s ease;
                }

                .event-card:hover {
                    transform: translateY(-5px);
                    box-shadow: 0 12px 24px rgba(0, 0, 0, 0.15);
                }

                .event-name {
                    margin: 0 0 0.625rem;
                    font-size: 1.125rem;
                    font-weight: 600;
                    color: #333;
                }

                .file-link {
                    color: #007bff;
                    text-decoration: none;
                }

                .file-link:hover {
                    text-decoration: underline;
                }

                .status {
                    margin: 0;
                    font-size: 0.875rem;
                    color: #555;
                }

                .status span {
                    font-weight: 500;
                }

                .verified {
                    color: green;
                }

                .pending {
                    color: red;
                }

                .divider {
                    border: 0;
                    height: 1px;
                    background-color: #eee;
                    margin: 0.625rem 0;
                }
            `}</style>

            <div className="dashboard">
                <h2>Participation List Uploads</h2>
                {events.length === 0 ? (
                    <div className="no-events">
                        <p>No events available</p>
                    </div>
                ) : (
                    events.map(event => (
                        <div key={event._id} className="event-card">
                            <h3 className="event-name">
                                Event Name: {capitalize(event.eventName)} - {new Date(event.eventDate).toLocaleDateString()}
                            </h3>
                            <h3 className="status">
                                Participation File: <a href={`http://localhost:5000/api/events/download/${event._id}`} className="file-link">
                                    {event.fileName}
                                </a>
                            </h3>
                            <h3 className="status">
                                Status: <span className={event.status === 'verified' ? 'verified' : 'pending'}>
                                    {event.status}
                                </span>
                            </h3>
                            <hr className="divider" />
                        </div>
                    ))
                )}
            </div>

        </>
    );
};

export default ParticipationListDashboardOperator;
