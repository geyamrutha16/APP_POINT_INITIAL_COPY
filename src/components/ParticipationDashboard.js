//            await axios.put(`http://localhost:5000/api/events/verifyEvent/${id}`, { status });
import React, { useState, useEffect } from "react";
import axios from "axios";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const ParticipationDashboard = () => {
    const [events, setEvents] = useState([]);
    const [deleteDate, setDeleteDate] = useState("");
    const [isLoading, setIsLoading] = useState(true);
    const [updatingEvent, setUpdatingEvent] = useState({ id: null, action: null });
    const API_BASE = process.env.REACT_APP_API_BASE || 'http://localhost:5000';

    useEffect(() => {
        const fetchEvents = async () => {
            try {
                const response = await axios.get(`${API_BASE}/api/events`);
                // Sort events by dateUploaded (latest first)
                const sortedEvents = response.data.sort((a, b) => new Date(b.dateUploaded) - new Date(a.dateUploaded));
                setEvents(sortedEvents);
            } catch (error) {
                console.error("Error fetching events:", error);
                toast.error("Error fetching events");
            } finally {
                setIsLoading(false);
            }
        };

        fetchEvents();
    }, []);

    const handleUpdateStatus = async (id, status) => {
        setUpdatingEvent({ id, action: status });
        try {
            await axios.put(`${API_BASE}/api/events/verifyEvent/${id}`, { status });
            toast.success(`Event ${status} successfully!`);

            // Update the event status in the UI
            const updatedEvents = events.map((event) =>
                event._id === id ? { ...event, status } : event
            );
            setEvents(updatedEvents);
        } catch (error) {
            console.error("Error updating event status:", error.response ? error.response.data : error.message);
            toast.error("Error updating event status");
        } finally {
            setUpdatingEvent({ id: null, action: null });
        }
    };

    const handleDeleteByDate = async () => {
        if (!deleteDate) {
            toast.error("Please select a date before deleting.");
            return;
        }

        const confirmDelete = window.confirm(`Are you sure you want to delete all events before ${deleteDate}?`);
        if (!confirmDelete) return;

        try {
            const response = await fetch(`${API_BASE}/api/events/deleteEventsBeforeDate`, {
                method: "DELETE",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ deleteDate }),
            });

            const data = await response.json();

            if (response.ok) {
                // Remove the deleted events from the frontend state
                setEvents((prevEvents) =>
                    prevEvents.filter((event) => new Date(event.eventDate) >= new Date(deleteDate))
                );
                toast.success(`${data.deletedCount} events deleted successfully`);
                setDeleteDate(""); // Clear the date field after successful deletion
            } else {
                toast.error(data.message || "Failed to delete events");
            }
        } catch (error) {
            console.error("Error deleting events:", error);
            toast.error("Error deleting events. Please try again.");
        }
    };

    return (
        <>
            <style>{`
                .min-h-screen {
                    min-height: 100vh;
                    background: linear-gradient(to bottom right, #f3f4f6, #e5e7eb);
                    padding: 2.5rem;
                }

                .max-w-4xl {
                    max-width: 64rem;
                    margin: auto;
                    background-color: #ffffff;
                    border-radius: 1.5rem;
                    box-shadow: 0 10px 20px rgba(0, 0, 0, 0.1);
                    padding: 2rem;
                }

                .text-4xl {
                    font-size: 2.5rem;
                    font-weight: 800;
                    text-align: center;
                    margin-bottom: 2rem;
                    color: #1f2937;
                }

                .grid {
                    display: grid;
                    gap: 1.5rem;
                    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
                }

                .bg-white {
                    background-color: #ffffff;
                }

                .rounded-lg {
                    border-radius: 1rem;
                }

                .shadow-lg {
                    box-shadow: 0 8px 16px rgba(0, 0, 0, 0.1);
                }

                .p-6 {
                    padding: 1.5rem;
                }

                .hover\\:shadow-lg:hover {
                    box-shadow: 0 12px 24px rgba(0, 0, 0, 0.15);
                }

                .transition-shadow {
                    transition: box-shadow 0.3s ease;
                }

                .text-xl {
                    font-size: 1.25rem;
                    font-weight: 600;
                    color: #374151;
                }

                .text-sm {
                    font-size: 0.875rem;
                    color: #6b7280;
                }

                .text-green-600 {
                    color: #16a34a;
                }

                .text-yellow-600 {
                    color: #ca8a04;
                }

                .text-red-600 {
                    color: #dc2626;
                }

                .bg-blue-500 {
                    background-color: #3b82f6;
                }

                .bg-red-500 {
                    background-color: #ef4444;
                }

                .text-white {
                    color: #ffffff;
                }

                .rounded-md {
                    border-radius: 0.375rem;
                }

                .mt-4 {
                    margin-top: 1rem;
                }

                .w-full {
                    width: 100%;
                }

                .hover\\:bg-blue-600:hover {
                    background-color: #2563eb;
                }

                .hover\\:bg-red-600:hover {
                    background-color: #dc2626;
                }

                .transition-colors {
                    transition: background-color 0.2s ease;
                }

                .animate-spin {
                    animation: spin 1s linear infinite;
                }

                @keyframes spin {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }

                .loading-spinner {
                    border: 4px solid #e5e7eb;
                    border-top: 4px solid #3b82f6;
                    border-radius: 50%;
                    width: 24px;
                    height: 24px;
                    margin: auto;
                    animation: spin 1s linear infinite;
                }

                .text-center {
                    text-align: center;
                }
            `}</style>

            <div className="min-h-screen">
                <div className="max-w-4xl bg-white rounded-lg shadow-lg p-6">
                    {/* Add the date deletion controls at the top */}
                    <div style={{ display: "flex", justifyContent: "flex-end", alignItems: "center", marginBottom: "20px" }}>
                        <input
                            type="date"
                            value={deleteDate}
                            onChange={(e) => setDeleteDate(e.target.value)}
                            style={{ padding: "5px", marginRight: "10px" }}
                        />
                        <button
                            style={{
                                padding: "10px 15px",
                                fontSize: "1rem",
                                color: "#fff",
                                backgroundColor: "#dc3545",
                                border: "none",
                                borderRadius: "4px",
                                cursor: "pointer",
                                transition: "background-color 0.3s ease-in-out",
                            }}
                            onClick={handleDeleteByDate}
                        >
                            Delete Events Before Date
                        </button>
                    </div>

                    <h2 className="text-4xl">Events Dashboard</h2>

                    {isLoading ? (
                        <div className="flex justify-center items-center h-64">
                            <div className="loading-spinner"></div>
                        </div>
                    ) : events.length === 0 ? (
                        <p className="text-gray-600 text-center">No events available.</p>
                    ) : (
                        <div className="grid">
                            {events.map((event) => (
                                <div
                                    key={event._id}
                                    className="bg-white rounded-lg shadow-lg p-6 hover:shadow-lg transition-shadow"
                                >
                                    <div className="flex justify-between items-center mb-4">
                                        <div>
                                            <h4 className="text-xl">{event.eventName}</h4>
                                            <p className="text-sm">
                                                {new Date(event.eventDate).toLocaleDateString()}
                                            </p>
                                        </div>
                                        <p
                                            className={`text-sm font-medium ${event.status === "verified"
                                                ? "text-green-600"
                                                : event.status === "rejected"
                                                    ? "text-red-600"
                                                    : "text-yellow-600"
                                                }`}
                                        >
                                            {event.status}
                                        </p>
                                    </div>

                                    <a
                                        href={`${API_BASE}/api/events/download/${event._id}`}
                                        className="text-blue-500 hover:text-blue-600 transition-colors"
                                    >
                                        Download: {event.fileName}
                                    </a>

                                    {event.status === "pending" && (
                                        <div className="mt-4 flex gap-2">
                                            <button
                                                onClick={() => handleUpdateStatus(event._id, "verified")}
                                                className="w-40 m-3 bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600 transition-colors flex justify-center items-center"
                                                disabled={updatingEvent.id === event._id && updatingEvent.action === "verified"}
                                            >
                                                {updatingEvent.id === event._id && updatingEvent.action === "verified" ? (
                                                    <div className="loading-spinner"></div>
                                                ) : (
                                                    "Verify"
                                                )}
                                            </button>
                                            <button
                                                onClick={() => handleUpdateStatus(event._id, "rejected")}
                                                className="w-40 m-3 bg-red-500 text-white px-4 py-2 rounded-md hover:bg-red-600 transition-colors flex justify-center items-center"
                                                disabled={updatingEvent.id === event._id && updatingEvent.action === "rejected"}
                                            >
                                                {updatingEvent.id === event._id && updatingEvent.action === "rejected" ? (
                                                    <div className="loading-spinner"></div>
                                                ) : (
                                                    "Reject"
                                                )}
                                            </button>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <ToastContainer position="top-right" autoClose={3000} />
            </div>
        </>
    );
};

export default ParticipationDashboard;
/*
import React, { useState, useEffect } from "react";
import axios from "axios";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const ParticipationDashboard = () => {
    const [events, setEvents] = useState([]);
    const [deleteDate, setDeleteDate] = useState("");
    const [isLoading, setIsLoading] = useState(true);
    const [updatingEvent, setUpdatingEvent] = useState({ id: null, action: null }); // Track which event and action is being updated

    useEffect(() => {
        const fetchEvents = async () => {
            try {
                const response = await axios.get("http://localhost:5000/api/events");
                // Sort events by dateUploaded (latest first)
                const sortedEvents = response.data.sort((a, b) => new Date(b.dateUploaded) - new Date(a.dateUploaded));
                setEvents(sortedEvents); // Ensure events state is updated
            } catch (error) {
                console.error("Error fetching events:", error);
                toast.error("Error fetching events");
            } finally {
                setIsLoading(false);
            }
        };

        fetchEvents();
    }, []);


    const handleUpdateStatus = async (id, status) => {
        setUpdatingEvent({ id, action: status }); // Set the current action
        try {
            await axios.put(`http://localhost:5000/api/events/verifyEvent/${id}`, { status });
            toast.success(`Event ${status} successfully!`);

            // Update the event status in the UI
            const updatedEvents = events.map((event) =>
                event._id === id ? { ...event, status } : event
            );
            setEvents(updatedEvents);
        } catch (error) {
            console.error("Error updating event status:", error.response ? error.response.data : error.message);
            toast.error("Error updating event status");
        } finally {
            setUpdatingEvent({ id: null, action: null }); // Reset the action
        }
    };

    const handleDeleteByDate = async () => {
        if (!deleteDate) {
            toast.error("Please select a date before deleting.");
            return;
        }

        const confirmDelete = window.confirm(`Are you sure you want to delete all events before ${deleteDate}?`);
        if (!confirmDelete) return;

        try {
            const response = await fetch("http://localhost:5000/api/operator/deleteEventsBeforeDate", {
                method: "DELETE",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ deleteDate }),
            });

            const data = await response.json();

            if (response.ok) {
                // Remove the deleted events from the frontend state
                setEvents((prevEvents) =>
                    prevEvents.filter((event) => new Date(event.eventDate) >= new Date(deleteDate))
                );
                toast.success(`${data.deletedCount} events deleted successfully`);
            } else {
                toast.error(data.message || "Failed to delete events");
            }
        } catch (error) {
            console.error("Error deleting events:", error);
            toast.error("Error deleting events. Please try again.");
        }
    };

    return (
        <>
            <style>{`
                .min-h-screen {
                    min-height: 100vh;
                    background: linear-gradient(to bottom right, #f3f4f6, #e5e7eb);
                    padding: 2.5rem;
                }

                .max-w-4xl {
                    max-width: 64rem;
                    margin: auto;
                    background-color: #ffffff;
                    border-radius: 1.5rem;
                    box-shadow: 0 10px 20px rgba(0, 0, 0, 0.1);
                    padding: 2rem;
                }

                .text-4xl {
                    font-size: 2.5rem;
                    font-weight: 800;
                    text-align: center;
                    margin-bottom: 2rem;
                    color: #1f2937;
                }

                .grid {
                    display: grid;
                    gap: 1.5rem;
                    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
                }

                .bg-white {
                    background-color: #ffffff;
                }

                .rounded-lg {
                    border-radius: 1rem;
                }

                .shadow-lg {
                    box-shadow: 0 8px 16px rgba(0, 0, 0, 0.1);
                }

                .p-6 {
                    padding: 1.5rem;
                }

                .hover\\:shadow-lg:hover {
                    box-shadow: 0 12px 24px rgba(0, 0, 0, 0.15);
                }

                .transition-shadow {
                    transition: box-shadow 0.3s ease;
                }

                .text-xl {
                    font-size: 1.25rem;
                    font-weight: 600;
                    color: #374151;
                }

                .text-sm {
                    font-size: 0.875rem;
                    color: #6b7280;
                }

                .text-green-600 {
                    color: #16a34a;
                }

                .text-yellow-600 {
                    color: #ca8a04;
                }

                .text-red-600 {
                    color: #dc2626;
                }

                .bg-blue-500 {
                    background-color: #3b82f6;
                }

                .bg-red-500 {
                    background-color: #ef4444;
                }

                .text-white {
                    color: #ffffff;
                }

                .rounded-md {
                    border-radius: 0.375rem;
                }

                .mt-4 {
                    margin-top: 1rem;
                }

                .w-full {
                    width: 100%;
                }

                .hover\\:bg-blue-600:hover {
                    background-color: #2563eb;
                }

                .hover\\:bg-red-600:hover {
                    background-color: #dc2626;
                }

                .transition-colors {
                    transition: background-color 0.2s ease;
                }

                .animate-spin {
                    animation: spin 1s linear infinite;
                }

                @keyframes spin {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }

                .loading-spinner {
                    border: 4px solid #e5e7eb;
                    border-top: 4px solid #3b82f6;
                    border-radius: 50%;
                    width: 24px;
                    height: 24px;
                    margin: auto;
                    animation: spin 1s linear infinite;
                }

                .text-center {
                    text-align: center;
                }
            `}</style>
            {/*
            <div style={{ display: "flex", justifyContent: "flex-end", alignItems: "center", marginBottom: "20px" }}>
                <input
                    type="date"
                    value={deleteDate}
                    onChange={(e) => setDeleteDate(e.target.value)}
                    style={{ padding: "5px", marginRight: "10px" }}
                />
                <button
                    style={{
                        padding: "10px 15px",
                        fontSize: "1rem",
                        color: "#fff",
                        backgroundColor: "#dc3545",
                        border: "none",
                        borderRadius: "4px",
                        cursor: "pointer",
                        transition: "background-color 0.3s ease-in-out",
                    }}
                    onClick={handleDeleteByDate}
                >
                    Delete Events Before Date
                </button>
            </div>
            
            <div className="min-h-screen">
                <div className="max-w-4xl bg-white rounded-lg shadow-lg p-6">
                    <h2 className="text-4xl">Events Dashboard</h2>

                    {isLoading ? (
                        <div className="flex justify-center items-center h-64">
                            <div className="loading-spinner"></div>
                        </div>
                    ) : events.length === 0 ? (
                        <p className="text-gray-600 text-center">No events available.</p>
                    ) : (
                        <div className="grid">
                            {events.map((event) => (
                                <div
                                    key={event._id}
                                    className="bg-white rounded-lg shadow-lg p-6 hover:shadow-lg transition-shadow"
                                >
                                    <div className="flex justify-between items-center mb-4">
                                        <div>
                                            <h4 className="text-xl">{event.eventName}</h4>
                                            <p className="text-sm">
                                                {new Date(event.eventDate).toLocaleDateString()}
                                            </p>
                                        </div>
                                        <p
                                            className={`text-sm font-medium ${event.status === "verified"
                                                ? "text-green-600"
                                                : event.status === "rejected"
                                                    ? "text-red-600"
                                                    : "text-yellow-600"
                                                }`}
                                        >
                                            {event.status}
                                        </p>
                                    </div>

                                    <a
                                        href={`http://localhost:5000/api/events/download/${event._id}`}
                                        className="text-blue-500 hover:text-blue-600 transition-colors"
                                    >
                                        Download: {event.fileName}
                                    </a>

                                    {event.status === "pending" && (
                                        <div className="mt-4 flex gap-2">
                                            <button
                                                onClick={() => handleUpdateStatus(event._id, "verified")}
                                                className="w-40 m-3 bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600 transition-colors flex justify-center items-center"
                                                disabled={updatingEvent.id === event._id && updatingEvent.action === "verified"}
                                            >
                                                {updatingEvent.id === event._id && updatingEvent.action === "verified" ? (
                                                    <div className="loading-spinner"></div>
                                                ) : (
                                                    "Verify"
                                                )}
                                            </button>
                                            <button
                                                onClick={() => handleUpdateStatus(event._id, "rejected")}
                                                className="w-40 m-3 bg-red-500 text-white px-4 py-2 rounded-md hover:bg-red-600 transition-colors flex justify-center items-center"
                                                disabled={updatingEvent.id === event._id && updatingEvent.action === "rejected"}
                                            >
                                                {updatingEvent.id === event._id && updatingEvent.action === "rejected" ? (
                                                    <div className="loading-spinner"></div>
                                                ) : (
                                                    "Reject"
                                                )}
                                            </button>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <ToastContainer position="top-right" autoClose={3000} />
            </div>
        </>
    );
};

export default ParticipationDashboard;
*/