import React, { useEffect, useState } from 'react';
import axios from 'axios';
import * as XLSX from 'xlsx';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { ClipLoader } from 'react-spinners';

const ViewForm = () => {
    const [forms, setForms] = useState([]);
    const [selectedParticipants, setSelectedParticipants] = useState({});
    const [selectedSubEvent, setSelectedSubEvent] = useState({});
    const [loading, setLoading] = useState(true);

    const fetchForms = async () => {
        try {
            const { data } = await axios.get('/api/forms/all-with-submissions');
            setForms(data);

            // Initialize selected sub-event for multi-event forms
            const initialSubEvents = {};
            data.forEach(form => {
                if (form.type === 'multi' && form.subEvents?.length) {
                    initialSubEvents[form._id] = form.subEvents[0].name; // Store just the name
                }
            });
            setSelectedSubEvent(initialSubEvents);
        } catch (err) {
            console.error('Error fetching forms:', err);
            toast.error('Failed to load forms');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchForms();
    }, []);

    const toggleParticipant = (formId, hallticket) => {
        setSelectedParticipants(prev => {
            const current = prev[formId] || [];
            const updated = current.includes(hallticket)
                ? current.filter(h => h !== hallticket)
                : [...current, hallticket];
            return { ...prev, [formId]: updated };
        });
    };

    const handleSubEventChange = (formId, event) => {
        setSelectedSubEvent(prev => ({
            ...prev,
            [formId]: event.target.value
        }));
        // Clear selection when changing sub-event
        setSelectedParticipants(prev => ({ ...prev, [formId]: [] }));
    };

    const handleMarkAsParticipants = async (formId) => {
        const form = forms.find(f => f._id === formId);
        if (!form) return;

        const halltickets = selectedParticipants[formId] || [];
        if (halltickets.length === 0) {
            toast.error('Please select at least one participant');
            return;
        }

        try {
            const payload = {
                formId,
                halltickets,
                isMultiEvent: form.type === 'multi'
            };

            if (form.type === 'multi') {
                payload.subEvent = selectedSubEvent[formId];
                if (!payload.subEvent) {
                    toast.error('Please select a sub-event');
                    return;
                }
            }

            const { data } = await axios.patch('/api/forms/mark-participants', payload);

            toast.success(data.message);

            // Update local state
            setForms(prevForms =>
                prevForms.map(f => {
                    if (f._id === formId) {
                        const updatedSubmissions = f.submissions.map(sub => {
                            if (halltickets.includes(sub.hallticket)) {
                                if (form.type === 'multi') {
                                    return {
                                        ...sub,
                                        participationStatus: {
                                            ...sub.participationStatus,
                                            [selectedSubEvent[formId]]: true
                                        }
                                    };
                                } else {
                                    return {
                                        ...sub,
                                        isParticipant: true
                                    };
                                }
                            }
                            return sub;
                        });

                        return {
                            ...f,
                            submissions: updatedSubmissions,
                            participantCount: data.participantCount
                        };
                    }
                    return f;
                })
            );
            console.log(forms);
            // Clear selection for this form
            setSelectedParticipants(prev => ({ ...prev, [formId]: [] }));
        } catch (err) {
            console.error('Error marking participants:', err);
            toast.error(err.response?.data?.message || 'Failed to mark participants');
        }
    };

    const exportToExcel = (data, filename) => {
        const worksheet = XLSX.utils.json_to_sheet(data);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Sheet1");
        XLSX.writeFile(workbook, `${filename}.xlsx`);
    };

    const handleDownload = (formId, type) => {
        const form = forms.find(f => f._id === formId);
        if (!form) return;

        let data;
        if (type === 'all') {
            data = form.submissions;
        } else {
            // For multi-event forms, filter by selected sub-event
            if (form.type === 'multi' && selectedSubEvent[formId]) {
                data = form.submissions.filter(sub =>
                    selectedParticipants[formId]?.includes(sub.hallticket) &&
                    sub.participationStatus?.[selectedSubEvent[formId]]
                );
            } else {
                data = form.submissions.filter(sub =>
                    selectedParticipants[formId]?.includes(sub.hallticket)
                );
            }
        }

        if (data.length === 0) {
            toast.info(`No ${type === 'all' ? 'registrations' : 'selected participants'} to download`);
            return;
        }

        exportToExcel(data, `${form.eventName}_${type === 'all' ? 'registrations' : 'participants'}`);
    };

    const getParticipantsForSubEvent = (form, subEvent) => {
        return form.submissions.filter(sub =>
            sub.participationStatus?.[subEvent]
        );
    };

    if (loading) return (
        <div className="flex justify-center items-center h-screen">
            <ClipLoader color="#3B82F6" size={50} />
        </div>
    );

    return (
        <div className="max-w-6xl mx-auto p-6">
            <ToastContainer position="top-right" autoClose={3000} />
            <h1 className="text-2xl font-bold mb-6">Event Forms Management</h1>

            {forms.length === 0 ? (
                <div className="text-center mt-8 text-gray-500">No forms found.</div>
            ) : (
                <div className="space-y-6">
                    {forms.map(form => (
                        <div key={form._id} className="border rounded-lg p-4 shadow-sm bg-white">
                            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                                <div>
                                    <h2 className="text-xl font-semibold">{form.eventName}</h2>
                                    <p className="text-gray-600">{form.eventDescription}</p>
                                    <div className="mt-2 space-y-1 text-sm">
                                        <p><span className="font-medium">Date:</span> {new Date(form.startDate).toLocaleDateString()} - {new Date(form.endDate).toLocaleDateString()}</p>
                                        <p><span className="font-medium">Fee:</span> ₹{form.registrationFee}</p>
                                        <p><span className="font-medium">Type:</span> {form.type === 'multi' ? 'Multiple Sub-events' : 'Single Event'}</p>
                                        <p><span className="font-medium">Registrations:</span> {form.registeredCount} | <span className="font-medium">Participants:</span> {form.participantCount}</p>
                                    </div>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    <button
                                        onClick={() => handleDownload(form._id, 'all')}
                                        className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 text-sm"
                                    >
                                        Export All
                                    </button>
                                    <button
                                        onClick={() => handleDownload(form._id, 'selected')}
                                        className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm"
                                        disabled={!selectedParticipants[form._id]?.length}
                                    >
                                        Export Selected ({selectedParticipants[form._id]?.length || 0})
                                    </button>
                                </div>
                            </div>

                            <div className="mt-4">
                                {form.type === 'multi' && form.subEvents?.length > 0 && (
                                    <div className="mb-4">
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Select Sub-event
                                        </label>
                                        {/*
                                        <select
                                            value={selectedSubEvent[form._id] || ''}
                                            onChange={(e) => handleSubEventChange(form._id, e)}
                                            className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                                        >
                                            {form.subEvents.map((event, index) => (
                                                <option key={index} value={event}>
                                                    {event}
                                                </option>
                                            ))}
                                        </select>
                                        */}
                                        <select
                                            value={selectedSubEvent[form._id] || ''}
                                            onChange={(e) => handleSubEventChange(form._id, e)}
                                            className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                                        >
                                            {form.subEvents.map((event, index) => (
                                                <option key={index} value={event.name}>  {/* Use event.name as value */}
                                                    {event.name}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                )}

                                <button
                                    onClick={() => handleMarkAsParticipants(form._id)}
                                    className="px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700 mb-4 text-sm"
                                    disabled={!selectedParticipants[form._id]?.length}
                                >
                                    Mark Selected as Participants ({selectedParticipants[form._id]?.length || 0})
                                </button>

                                <h3 className="font-medium mb-2">
                                    {form.type === 'multi' && selectedSubEvent[form._id]
                                        ? `Participants for ${selectedSubEvent[form._id]} (${getParticipantsForSubEvent(form, selectedSubEvent[form._id]).length})`
                                        : `All Registrations (${form.submissions?.length || 0})`}
                                </h3>

                                {form.submissions?.length === 0 ? (
                                    <p className="text-gray-500">No registrations yet.</p>
                                ) : (
                                    <div className="overflow-x-auto">
                                        <table className="min-w-full divide-y divide-gray-200">
                                            <thead className="bg-gray-50">
                                                <tr>
                                                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Select</th>
                                                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                                                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Hallticket</th>
                                                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                                                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Class</th>
                                                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Year/Sem</th>
                                                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">TXN ID</th>
                                                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
                                                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                                                </tr>
                                            </thead>
                                            <tbody className="bg-white divide-y divide-gray-200">
                                                {form.submissions
                                                    .filter(sub => {
                                                        if (form.type !== 'multi') return true; // Show all for single events
                                                        if (!selectedSubEvent[form._id]) return false; // If no sub-event selected, show none
                                                        // For multi-events, only show submissions for the selected sub-event
                                                        return sub.participationStatus?.[selectedSubEvent[form._id]];
                                                    })
                                                    .map((sub, index) => {
                                                        const isParticipant = form.type === 'multi'
                                                            ? sub.participationStatus?.[selectedSubEvent[form._id]]
                                                            : sub.isParticipant;

                                                        return (
                                                            <tr key={index} className={isParticipant ? 'bg-green-50' : ''}>
                                                                <td className="px-4 py-2 whitespace-nowrap">
                                                                    {!isParticipant && (
                                                                        <input
                                                                            type="checkbox"
                                                                            checked={selectedParticipants[form._id]?.includes(sub.hallticket) || false}
                                                                            onChange={() => toggleParticipant(form._id, sub.hallticket)}
                                                                            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                                                                        />
                                                                    )}
                                                                </td>
                                                                <td className="px-4 py-2 whitespace-nowrap">{sub.name}</td>
                                                                <td className="px-4 py-2 whitespace-nowrap">{sub.hallticket}</td>
                                                                <td className="px-4 py-2 whitespace-nowrap">{sub.email}</td>
                                                                <td className="px-4 py-2 whitespace-nowrap">{sub.classSection}</td>
                                                                <td className="px-4 py-2 whitespace-nowrap">Y{sub.year} S{sub.sem}</td>
                                                                <td className="px-4 py-2 whitespace-nowrap">{sub.transactionId}</td>
                                                                <td className="px-4 py-2 whitespace-nowrap">₹{sub.totalAmount}</td>
                                                                <td className="px-4 py-2 whitespace-nowrap">
                                                                    {isParticipant ? (
                                                                        <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs">
                                                                            Participant
                                                                        </span>
                                                                    ) : (
                                                                        <span className="px-2 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs">
                                                                            Registered
                                                                        </span>
                                                                    )}
                                                                </td>
                                                            </tr>
                                                        );
                                                    })}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default ViewForm;