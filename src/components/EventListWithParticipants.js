import React, { useEffect, useState } from 'react';
import axios from 'axios';

const EventListWithParticipants = () => {
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedEvent, setSelectedEvent] = useState(null);

    useEffect(() => {
        axios.get('http://localhost:5000/api/forms/registrations')
            .then(res => setEvents(res.data))
            .catch(err => {
                console.error('Error fetching events:', err);
                setError(err.message);
            })
            .finally(() => setLoading(false));
    }, []);

    if (loading) return (
        <div className="text-center mt-8">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mx-auto"></div>
            <p>Loading events...</p>
        </div>
    );

    if (error) return (
        <div className="text-center mt-8 text-red-500">
            <h2 className="text-xl font-bold">Error Loading Events</h2>
            <p>{error}</p>
            <button
                onClick={() => window.location.reload()}
                className="mt-4 px-4 py-2 bg-blue-500 text-white rounded"
            >
                Retry
            </button>
        </div>
    );

    return (
        <div className="max-w-6xl mx-auto p-6 bg-gray-50 min-h-screen">
            <h1 className="text-2xl font-bold mb-6 text-gray-800">Select Event Form</h1>

            <div className="bg-white rounded-lg shadow-md p-6 mb-6">
                <h2 className="text-xl font-semibold text-gray-700 mb-2">CODE HUNT - {new Date().toLocaleDateString()}</h2>
                <div className="border-t border-gray-200 my-4"></div>

                <div className="mb-6">
                    <h3 className="text-lg font-medium text-gray-700 mb-2">Total Registrations</h3>
                    <p className="text-3xl font-bold text-blue-600">{selectedEvent ? selectedEvent.participants.length : events.reduce((acc, event) => acc + (event.participants?.length || 0), 0)}</p>
                </div>

                <div className="flex flex-wrap gap-4 mb-6">
                    {events.map(event => (
                        <button
                            key={event._id}
                            onClick={() => setSelectedEvent(event)}
                            className={`px-4 py-2 rounded-md ${selectedEvent?._id === event._id ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
                        >
                            {event.eventName} - {event.verified}
                        </button>
                    ))}
                </div>

                {selectedEvent && (
                    <div className="border-t border-gray-200 pt-4">
                        <h3 className="text-lg font-medium text-gray-700 mb-4">Registration Responses</h3>
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Submitted At</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Event Name</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Event Date</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Full Name</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Class & Section</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Roll Number</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email Address</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Registration Fee</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {selectedEvent.participants.map((participant, index) => (
                                        <tr key={index}>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(participant.submittedAt).toLocaleString()}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{selectedEvent.eventName}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(selectedEvent.eventDate).toISOString().split('T')[0]}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{participant.fullName}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{participant.classSection}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{participant.rollNumber}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{participant.email}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{selectedEvent.registrationFee}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default EventListWithParticipants;
/*
import React, { useEffect, useState } from 'react';
import axios from 'axios';

const EventListWithParticipants = () => {
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [state, setState] = useState({
        events: [],
        loading: true,
        error: null
    });

    useEffect(() => {
        axios.get('http://localhost:5000/api/forms/registrations')
            .then(res => setEvents(res.data))
            .catch(err => console.error('Error fetching events:', err))
            .finally(() => setLoading(false));
    }, []);

    if (loading) return (
        <div className="text-center mt-8">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mx-auto"></div>
            <p>Loading events...</p>
        </div>
    );

    if (error) return (
        <div className="text-center mt-8 text-red-500">
            <h2 className="text-xl font-bold">Error Loading Events</h2>
            <p>{error}</p>
            <button
                onClick={() => window.location.reload()}
                className="mt-4 px-4 py-2 bg-blue-500 text-white rounded"
            >
                Retry
            </button>
        </div>
    );

    return (
        <div className="max-w-4xl mx-auto p-6">
            <h1 className="text-2xl font-bold mb-6">Events with Participants</h1>

            {events.length === 0 ? (
                <div className="text-center mt-8">
                    <p>No events found.</p>
                    <p className="text-sm text-gray-500">
                        Create a new event form to get started.
                    </p>
                </div>
            ) : (
                <div className="space-y-6">
                    {events.map(event => (
                        <EventCard key={event._id} event={event} />
                    ))}
                </div>
            )}
        </div>
    );
};

const EventCard = ({ event }) => {
    const participants = event.participants || [];

    return (
        <div className="border rounded-lg p-4 shadow-sm bg-white">
            <div className="flex flex-col md:flex-row md:items-start md:justify-between">
                <div className="flex-1">
                    <h2 className="text-xl font-semibold">{event.eventName || 'Unnamed Event'}</h2>
                    <p className="text-gray-600 mt-1">{event.eventDescription || 'No description available'}</p>

                    <div className="mt-3 space-y-1 text-sm">
                        <p>
                            <span className="font-medium">Date:</span>
                            <span className="ml-2">
                                {event.eventDate ? new Date(event.eventDate).toLocaleDateString() : 'Not specified'}
                            </span>
                        </p>
                        <p>
                            <span className="font-medium">Registration Fee:</span>
                            <span className="ml-2">₹{event.registrationFee || 0}</span>
                        </p>
                    </div>
                </div>

                {event.formLink && (
                    <a
                        href={event.formLink}
                        className="mt-3 md:mt-0 inline-block md:ml-4 px-4 py-2 bg-blue-50 text-blue-600 rounded hover:bg-blue-100"
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        View Form
                    </a>
                )}
            </div>

            <div className="mt-4 pt-4 border-t">
                <h3 className="font-medium flex items-center">
                    <span className="bg-gray-100 px-2 py-1 rounded-full text-sm mr-2">
                        {participants.length}
                    </span>
                    Participants
                </h3>

                {participants.length > 0 ? (
                    <div className="mt-2 space-y-2">
                        {participants.map((p, i) => (
                            <div key={i} className="p-3 bg-gray-50 rounded-lg">
                                <p className="font-medium">{p.name}</p>
                                <div className="grid grid-cols-2 gap-2 mt-1 text-sm">
                                    <p>Hallticket: {p.hallticket}</p>
                                    <p>Class: {p.classSection}</p>
                                    <p>Semester: {p.sem}</p>
                                    {p.transactionId && <p>TXN: {p.transactionId}</p>}
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="mt-2 text-gray-500 text-sm">
                        No participants have been marked for this event yet.
                    </p>
                )}
            </div>
        </div>
    );
};

export default EventListWithParticipants;
*/