import React, { useState, useEffect } from 'react';
import axios from 'axios';
import moment from 'moment';

const ParticipationList = () => {
    // Search states
    const [nameQuery, setNameQuery] = useState('');
    const [dateQuery, setDateQuery] = useState('');

    // Event states
    const [events, setEvents] = useState([]);
    const [filteredEvents, setFilteredEvents] = useState([]);

    // Selected event states
    const [selectedEvent, setSelectedEvent] = useState(null);
    const [participants, setParticipants] = useState([]);

    // UI states
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);

    // Fetch all events
    useEffect(() => {
        const fetchEvents = async () => {
            setIsLoading(true);
            try {
                const response = await axios.get('/api/events');
                setEvents(response.data);
                setFilteredEvents(response.data);
            } catch (err) {
                setError(err.response?.data?.message || err.message);
            } finally {
                setIsLoading(false);
            }
        };

        fetchEvents();
    }, []);

    // Filter events based on search criteria
    useEffect(() => {
        let results = events;

        if (nameQuery) {
            results = results.filter(event =>
                event.eventName.toLowerCase().includes(nameQuery.toLowerCase())
            );
        }

        if (dateQuery) {
            const searchDate = new Date(dateQuery);
            results = results.filter(event => {
                const eventStart = new Date(event.startDate);
                const eventEnd = new Date(event.endDate);
                return (
                    (eventStart <= searchDate && eventEnd >= searchDate) ||
                    eventStart.toDateString() === searchDate.toDateString()
                );
            });
        }

        setFilteredEvents(results);
    }, [nameQuery, dateQuery, events]);

    // Fetch participants for selected event
    const fetchParticipants = async (eventId) => {
        setIsLoading(true);
        try {
            const response = await axios.get(`/api/formss/${eventId}/participants`);
            setParticipants(response.data);
        } catch (err) {
            setError(err.response?.data?.message || err.message);
        } finally {
            setIsLoading(false);
        }
    };

    const handleEventClick = async (event) => {
        setSelectedEvent(event);
        await fetchParticipants(event._id);
    };

    const handleBackToList = () => {
        setSelectedEvent(null);
        setParticipants([]);
    };

    const calculateTotalFees = (event, submission) => {
        if (event.type === 'single') {
            return event.registrationFee;
        } else {
            // For multi-event, sum fees of selected sub-events
            return submission.selectedSubEvents.reduce((total, subEventName) => {
                const subEvent = event.subEvents.find(se => se.name === subEventName);
                return total + (subEvent?.fee || 0);
            }, 0);
        }
    };

    if (isLoading && !selectedEvent) {
        return <div className="loading">Loading events...</div>;
    }

    if (error) {
        return <div className="error">Error: {error}</div>;
    }

    if (selectedEvent) {
        return (
            <div className="event-details">
                <button onClick={handleBackToList} className="back-button">
                    &larr; Back to events
                </button>

                <div className="event-header">
                    {selectedEvent.eventLogo && (
                        <img
                            src={selectedEvent.eventLogo}
                            alt={selectedEvent.eventName}
                            className="event-logo"
                        />
                    )}
                    <h2>{selectedEvent.eventName}</h2>
                </div>

                <div className="event-info">
                    <p><strong>Description:</strong> {selectedEvent.eventDescription}</p>
                    <p><strong>Date:</strong> {moment(selectedEvent.startDate).format('LLL')} - {moment(selectedEvent.endDate).format('LLL')}</p>
                    <p><strong>Type:</strong> {selectedEvent.type === 'single' ? 'Single Event' : 'Multiple Sub-Events'}</p>
                    <p><strong>Registration Fee:</strong> ₹{selectedEvent.registrationFee}</p>
                    <p><strong>Allowed Years:</strong> {selectedEvent.allowedYears.join(', ')}</p>
                    <p><strong>Total Registrations:</strong> {selectedEvent.registeredCount}</p>
                    <p><strong>Total Participants:</strong> {selectedEvent.participantCount}</p>
                    {selectedEvent.formLink && (
                        <p>
                            <strong>Form Link:</strong>{' '}
                            <a href={selectedEvent.formLink} target="_blank" rel="noopener noreferrer">
                                {selectedEvent.formLink}
                            </a>
                        </p>
                    )}
                </div>

                {selectedEvent.type === 'multi' && selectedEvent.subEvents.length > 0 && (
                    <div className="sub-events">
                        <h3>Sub Events</h3>
                        <ul>
                            {selectedEvent.subEvents.map((subEvent, index) => (
                                <li key={index}>
                                    {subEvent.name} - ₹{subEvent.fee}
                                </li>
                            ))}
                        </ul>
                    </div>
                )}

                <h3>Participants ({participants.length})</h3>
                {isLoading ? (
                    <p>Loading participants...</p>
                ) : (
                    <div className="participants-container">
                        <div className="participants-summary">
                            <p>Total Collected: ₹{participants.reduce((sum, p) => sum + calculateTotalFees(selectedEvent, p), 0)}</p>
                        </div>
                        <div className="participants-list">
                            {participants.length > 0 ? (
                                <table>
                                    <thead>
                                        <tr>
                                            <th>Name</th>
                                            <th>Hall Ticket</th>
                                            <th>Email</th>
                                            <th>Class</th>
                                            <th>Year</th>
                                            <th>Sem</th>
                                            {selectedEvent.type === 'multi' && <th>Sub Events</th>}
                                            <th>Amount Paid</th>
                                            <th>Transaction ID</th>
                                            <th>Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {participants.map((participant, index) => (
                                            <tr key={index}>
                                                <td>{participant.name}</td>
                                                <td>{participant.hallticketNumber}</td>
                                                <td>{participant.email}</td>
                                                <td>{participant.classSection}</td>
                                                <td>{participant.year}</td>
                                                <td>{participant.sem}</td>
                                                {selectedEvent.type === 'multi' && (
                                                    <td>
                                                        {participant.selectedSubEvents?.join(', ') || 'None'}
                                                    </td>
                                                )}
                                                <td>₹{calculateTotalFees(selectedEvent, participant)}</td>
                                                <td>{participant.transactionId || 'N/A'}</td>
                                                <td>
                                                    <span className={`status ${participant.isParticipant ? 'confirmed' : 'pending'}`}>
                                                        {participant.isParticipant ? 'Confirmed' : 'Pending'}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            ) : (
                                <p>No participants yet.</p>
                            )}
                        </div>
                    </div>
                )}
            </div>
        );
    }

    return (
        <div className="event-search">
            <h1>Event Search</h1>

            <div className="search-filters">
                <div className="search-field">
                    <label htmlFor="name-search">Search by Name:</label>
                    <input
                        id="name-search"
                        type="text"
                        value={nameQuery}
                        onChange={(e) => setNameQuery(e.target.value)}
                        placeholder="Enter event name..."
                    />
                </div>

                <div className="search-field">
                    <label htmlFor="date-search">Search by Date:</label>
                    <input
                        id="date-search"
                        type="date"
                        value={dateQuery}
                        onChange={(e) => setDateQuery(e.target.value)}
                    />
                </div>
            </div>

            <div className="event-count">
                Found {filteredEvents.length} event{filteredEvents.length !== 1 ? 's' : ''}
            </div>

            <div className="event-list">
                {filteredEvents.length > 0 ? (
                    filteredEvents.map(event => (
                        <div
                            key={event._id}
                            className="event-card"
                            onClick={() => handleEventClick(event)}
                        >
                            {event.eventLogo && (
                                <img
                                    src={event.eventLogo}
                                    alt={event.eventName}
                                    className="event-thumbnail"
                                />
                            )}
                            <div className="event-card-content">
                                <h3>{event.eventName}</h3>
                                <p className="event-date">
                                    {moment(event.startDate).format('MMM D')} - {moment(event.endDate).format('MMM D, YYYY')}
                                </p>
                                <p className="event-type">
                                    {event.type === 'single' ? 'Single Event' : `${event.subEvents?.length || 0} Sub-Events`}
                                </p>
                                <div className="event-stats">
                                    <span>👥 {event.registeredCount} registered</span>
                                    <span>🎯 {event.participantCount} participating</span>
                                </div>
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="no-events">
                        <p>No events found matching your criteria.</p>
                        {/* Suggestions when search returns no results */}
                        {nameQuery && (
                            <div className="suggestions">
                                <p>Try searching for:</p>
                                <ul>
                                    {events.slice(0, 3).map(event => (
                                        <li key={event._id} onClick={() => handleEventClick(event)}>
                                            {event.eventName} ({moment(event.startDate).format('MMM YYYY')})
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default ParticipationList;