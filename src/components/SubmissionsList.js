import React, { useState, useEffect } from 'react';
import axios from 'axios';

const SubmissionsList = ({ formId }) => {
    const [submissions, setSubmissions] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchSubmissions = async () => {
            try {
                const response = await axios.get(`/api/forms/${formId}/submissions`);
                setSubmissions(response.data);
                setLoading(false);
            } catch (error) {
                console.error('Error fetching submissions:', error);
                setLoading(false);
            }
        };
        fetchSubmissions();
    }, [formId]);

    const markAsParticipant = async (submissionId) => {
        try {
            await axios.patch(`/api/forms/${formId}/mark-participant/${submissionId}`);
            setSubmissions(prev => prev.map(sub =>
                sub._id === submissionId ? { ...sub, isParticipant: true } : sub
            ));
        } catch (error) {
            console.error('Error marking participant:', error);
        }
    };

    if (loading) return <div>Loading...</div>;

    return (
        <div className="table-responsive">
            <table className="table table-striped">
                <thead>
                    <tr>
                        <th>Name</th>
                        <th>Hall Ticket</th>
                        <th>Year</th>
                        <th>Sem</th>
                        <th>Section</th>
                        <th>Sub Events</th>
                        <th>Amount</th>
                        <th>Transaction ID</th>
                        <th>Status</th>
                        <th>Action</th>
                    </tr>
                </thead>
                <tbody>
                    {submissions.map(sub => (
                        <tr key={sub._id}>
                            <td>{sub.name}</td>
                            <td>{sub.hallticket}</td>
                            <td>{sub.year}</td>
                            <td>{sub.sem}</td>
                            <td>{sub.classSection}</td>
                            <td>{sub.selectedSubEvents?.join(', ') || 'N/A'}</td>
                            <td>₹{sub.totalAmount}</td>
                            <td>{sub.transactionId || 'N/A'}</td>
                            <td>
                                {sub.isParticipant ? (
                                    <span className="badge bg-success">Participant</span>
                                ) : (
                                    <span className="badge bg-warning">Registered</span>
                                )}
                            </td>
                            <td>
                                {!sub.isParticipant && (
                                    <button
                                        className="btn btn-sm btn-primary"
                                        onClick={() => markAsParticipant(sub._id)}
                                    >
                                        Mark Participant
                                    </button>
                                )}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default SubmissionsList;