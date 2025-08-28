import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import '../App.css';

const InternalEventsList = () => {
    const [forms, setForms] = useState([]);
    const [deleteDate, setDeleteDate] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(true);
    const [expandedForm, setExpandedForm] = useState(null);
    const [selectedSubEvent, setSelectedSubEvent] = useState(null);
    const [generatingCertificates, setGeneratingCertificates] = useState(null);

    const fetchForms = () => {
        setLoading(true);
        axios.get('http://localhost:5000/api/forms/all-with-submissions')
            .then((res) => {
                const sortedForms = res.data.sort((a, b) =>
                    new Date(b.createdAt) - new Date(a.createdAt)
                );
                setForms(sortedForms);
            })
            .catch((err) => {
                console.error('Error fetching forms:', err);
                toast.error('Failed to load forms');
            })
            .finally(() => setLoading(false));
    };

    useEffect(() => {
        fetchForms();
    }, []);

    const handleDeleteByDate = async () => {
        if (!deleteDate) {
            toast.warning("Please select a date before deleting.");
            return;
        }

        const selectedDate = new Date(deleteDate);
        const confirmDelete = window.confirm(
            `This will permanently delete ALL forms created before ${selectedDate.toLocaleDateString()}.\n\n` +
            `Registered Count: ${forms.filter(f => new Date(f.createdAt) < selectedDate).length}\n` +
            `Participant Count: ${forms.filter(f => new Date(f.createdAt) < selectedDate).reduce((sum, form) => sum + form.participantCount, 0)}\n\n` +
            `Are you absolutely sure you want to proceed?`
        );

        if (!confirmDelete) return;

        try {
            setLoading(true);
            const response = await axios.delete('http://localhost:5000/api/forms/deleteBeforeDate', {
                data: { deleteDate },
                timeout: 30000
            });

            if (response.data.success) {
                const deletedCount = response.data.deletedCount;
                setForms(prev => prev.filter(form => new Date(form.createdAt) >= selectedDate));

                toast.success(
                    <div>
                        <div>Successfully deleted {deletedCount} form(s)</div>
                        <small>Forms before {selectedDate.toLocaleDateString()} removed</small>
                    </div>,
                    { autoClose: 5000 }
                );
            } else {
                throw new Error(response.data.message || 'Deletion failed');
            }
        } catch (error) {
            console.error("Delete error:", error);
            toast.error(
                <div>
                    <div>Failed to delete forms</div>
                    <small>{error.response?.data?.message || error.message}</small>
                </div>,
                { autoClose: 5000 }
            );
        } finally {
            setLoading(false);
            setDeleteDate('');
        }
    };

    const handleGenerateCertificates = async (formId) => {
        setGeneratingCertificates(formId);
        try {
            const response = await axios.post(`http://localhost:5000/api/forms/${formId}/generate-certificates`);

            setForms(prevForms => prevForms.map(form =>
                form._id === formId
                    ? { ...form, certificatesGenerated: true }
                    : form
            ));

            toast.success(
                <div>
                    <div>Certificates generated successfully!</div>
                    <small>{response.data.message}</small>
                </div>,
                { autoClose: 5000 }
            );
        } catch (error) {
            console.error("Certificate generation error:", error);
            toast.error(
                <div>
                    <div>Failed to generate certificates</div>
                    <small>{error.response?.data?.message || error.message}</small>
                </div>,
                { autoClose: 5000 }
            );
        } finally {
            setGeneratingCertificates(null);
        }
    };

    const toggleForm = (id) => {
        setExpandedForm(expandedForm === id ? null : id);
        setSelectedSubEvent(null);
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString();
    };

    const isParticipant = (submission, subEvent = null) => {
        if (!subEvent) {
            return submission.isParticipant;
        }
        return submission.participationStatus?.[subEvent] || false;
    };

    const filteredForms = forms
        .filter(form => form.eventName.toLowerCase().includes(searchTerm.toLowerCase()))
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    return (
        <div style={{ padding: '2rem' }}>
            <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginBottom: '1.5rem',
                flexWrap: 'wrap',
                gap: '1rem'
            }}>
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
                        minWidth: '200px'
                    }}
                />

                <div style={{ display: 'flex', gap: '1rem' }}>
                    <input
                        type="date"
                        value={deleteDate}
                        onChange={(e) => setDeleteDate(e.target.value)}
                        style={{ padding: '8px', borderRadius: '5px', border: '1px solid #ccc' }}
                    />
                    <button
                        onClick={handleDeleteByDate}
                        style={{
                            padding: '8px 16px',
                            backgroundColor: '#dc3545',
                            color: '#fff',
                            border: 'none',
                            borderRadius: '5px',
                            cursor: 'pointer',
                        }}
                    >
                        Delete Forms Before Date
                    </button>
                </div>
            </div>

            {loading ? (
                <div className="spinner"></div>
            ) : filteredForms.length === 0 ? (
                <div style={{
                    textAlign: 'center',
                    marginTop: '3rem',
                    fontSize: '1.2rem',
                    color: '#666'
                }}>
                    No forms found matching your search.
                </div>
            ) : (
                <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
                    {filteredForms.map((form) => (
                        <div key={form._id} style={{
                            border: '1px solid #ddd',
                            marginBottom: '1rem',
                            borderRadius: '8px',
                            overflow: 'hidden'
                        }}>
                            <div
                                onClick={() => toggleForm(form._id)}
                                style={{
                                    backgroundColor: '#f8f9fa',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    padding: '1rem',
                                    fontWeight: 'bold',
                                    borderBottom: expandedForm === form._id ? '1px solid #ddd' : 'none'
                                }}
                            >
                                <div>
                                    <h4 style={{ margin: 0 }}>{form.eventName}</h4>
                                    <small style={{ color: '#6c757d' }}>
                                        {formatDate(form.startDate)} - {formatDate(form.endDate)} |
                                        {form.type === 'multi' ? ' Multi-Event' : ' Single Event'} |
                                        Registered: {form.registeredCount} |
                                        Participants: {form.participantCount}
                                    </small>
                                </div>

                                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                    {form.certificatesGenerated ? (
                                        <span style={{ color: 'green', fontWeight: 'bold' }}>Certificates Generated</span>
                                    ) : (
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleGenerateCertificates(form._id);
                                            }}
                                            disabled={generatingCertificates === form._id}
                                            style={{
                                                padding: '8px 16px',
                                                backgroundColor: generatingCertificates === form._id ? '#6c757d' : '#28a745',
                                                color: '#fff',
                                                border: 'none',
                                                borderRadius: '5px',
                                                cursor: 'pointer',
                                                fontSize: '0.9rem'
                                            }}
                                        >
                                            {generatingCertificates === form._id ? (
                                                <span>Generating...</span>
                                            ) : (
                                                <span>Generate Certificates</span>
                                            )}
                                        </button>
                                    )}
                                    <span style={{ fontSize: '1.5rem' }}>
                                        {expandedForm === form._id ? '−' : '+'}
                                    </span>
                                </div>
                            </div>

                            {expandedForm === form._id && (
                                <div style={{ padding: '1rem', backgroundColor: '#fff' }}>
                                    <p><strong>Description:</strong> {form.eventDescription}</p>
                                    <p><strong>Type:</strong> {form.type.toUpperCase()}</p>
                                    <p><strong>Allowed Years:</strong> {form.allowedYears.join(', ')}</p>
                                    <p><strong>Created At:</strong> {new Date(form.createdAt).toLocaleString()}</p>

                                    {form.type === 'multi' && (
                                        <div style={{ margin: '1rem 0' }}>
                                            <h5>Sub Events:</h5>
                                            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                                                <button
                                                    onClick={() => setSelectedSubEvent(null)}
                                                    style={{
                                                        padding: '5px 10px',
                                                        backgroundColor: !selectedSubEvent ? '#007bff' : '#f8f9fa',
                                                        color: !selectedSubEvent ? '#fff' : '#212529',
                                                        border: '1px solid #ddd',
                                                        borderRadius: '4px',
                                                        cursor: 'pointer'
                                                    }}
                                                >
                                                    All ({form.submissions.length})
                                                </button>
                                                {form.subEvents?.map((subEvent) => (
                                                    <button
                                                        key={subEvent.name}
                                                        onClick={() => setSelectedSubEvent(subEvent.name)}
                                                        style={{
                                                            padding: '5px 10px',
                                                            backgroundColor: selectedSubEvent === subEvent.name ? '#007bff' : '#f8f9fa',
                                                            color: selectedSubEvent === subEvent.name ? '#fff' : '#212529',
                                                            border: '1px solid #ddd',
                                                            borderRadius: '4px',
                                                            cursor: 'pointer'
                                                        }}
                                                    >
                                                        {subEvent.name} ({form.submissions.filter(s =>
                                                            s.selectedSubEvents?.includes(subEvent.name)).length})
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    <div style={{ marginTop: '1rem' }}>
                                        <h5>Submissions:</h5>
                                        <div style={{
                                            maxHeight: '400px',
                                            overflowY: 'auto',
                                            border: '1px solid #eee',
                                            borderRadius: '4px',
                                            padding: '0.5rem'
                                        }}>
                                            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                                <thead>
                                                    <tr style={{ backgroundColor: '#f8f9fa' }}>
                                                        <th style={{ padding: '8px', textAlign: 'left' }}>Name</th>
                                                        <th style={{ padding: '8px', textAlign: 'left' }}>Hallticket</th>
                                                        <th style={{ padding: '8px', textAlign: 'left' }}>Year/Sem</th>
                                                        {form.type === 'multi' && <th style={{ padding: '8px', textAlign: 'left' }}>Events</th>}
                                                        <th style={{ padding: '8px', textAlign: 'left' }}>Status</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {form.submissions
                                                        .filter(sub => !selectedSubEvent || sub.selectedSubEvents?.includes(selectedSubEvent))
                                                        .map((sub, idx) => (
                                                            <tr key={idx} style={{
                                                                borderBottom: '1px solid #eee',
                                                                backgroundColor: isParticipant(sub, selectedSubEvent) ? '#e8f5e9' : 'inherit'
                                                            }}>
                                                                <td style={{ padding: '8px' }}>{sub.name}</td>
                                                                <td style={{ padding: '8px' }}>{sub.hallticketNumber}</td>
                                                                <td style={{ padding: '8px' }}>Y{sub.year} S{sub.sem}</td>
                                                                {form.type === 'multi' && (
                                                                    <td style={{ padding: '8px' }}>
                                                                        {sub.selectedSubEvents?.join(', ')}
                                                                    </td>
                                                                )}
                                                                <td style={{ padding: '8px' }}>
                                                                    {form.type === 'multi' ? (
                                                                        selectedSubEvent ? (
                                                                            <span style={{
                                                                                padding: '3px 8px',
                                                                                borderRadius: '12px',
                                                                                backgroundColor: isParticipant(sub, selectedSubEvent) ? '#e8f5e9' : '#fff3e0',
                                                                                color: isParticipant(sub, selectedSubEvent) ? '#2e7d32' : '#e65100',
                                                                                fontSize: '12px'
                                                                            }}>
                                                                                {isParticipant(sub, selectedSubEvent) ? 'Participant' : 'Registered'}
                                                                            </span>
                                                                        ) : (
                                                                            <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                                                                                {sub.selectedSubEvents?.map(event => (
                                                                                    <span
                                                                                        key={event}
                                                                                        style={{
                                                                                            padding: '3px 8px',
                                                                                            borderRadius: '12px',
                                                                                            backgroundColor: sub.participationStatus?.[event] ? '#e8f5e9' : '#fff3e0',
                                                                                            color: sub.participationStatus?.[event] ? '#2e7d32' : '#e65100',
                                                                                            fontSize: '12px'
                                                                                        }}
                                                                                    >
                                                                                        {event}: {sub.participationStatus?.[event] ? 'Participant' : 'Registered'}
                                                                                    </span>
                                                                                ))}
                                                                            </div>
                                                                        )
                                                                    ) : (
                                                                        <span style={{
                                                                            padding: '3px 8px',
                                                                            borderRadius: '12px',
                                                                            backgroundColor: sub.isParticipant ? '#e8f5e9' : '#fff3e0',
                                                                            color: sub.isParticipant ? '#2e7d32' : '#e65100',
                                                                            fontSize: '12px'
                                                                        }}>
                                                                            {sub.isParticipant ? 'Participant' : 'Registered'}
                                                                        </span>
                                                                    )}
                                                                </td>
                                                            </tr>
                                                        ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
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