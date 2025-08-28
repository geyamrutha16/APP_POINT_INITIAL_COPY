import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const AdminFormCreator = () => {
    const [formData, setFormData] = useState({
        eventName: '',
        eventDescription: '',
        eventLogo: '',
        type: 'single',
        fields: ['name', 'hallticket', 'classSection'],
        allowedYears: [],
        registrationFee: 0,
        subEvents: [],
        startDate: '',
        endDate: ''
    });
    const [newSubEvent, setNewSubEvent] = useState({ name: '', fee: 0 });
    const [success, setSuccess] = useState(false);
    const [formLink, setFormLink] = useState('');
    const [countdown, setCountdown] = useState(10);
    const [isLoading, setIsLoading] = useState(false);
    const [logoError, setLogoError] = useState('');

    // Countdown timer effect
    useEffect(() => {
        let timer;
        if (success && countdown > 0) {
            timer = setTimeout(() => setCountdown(countdown - 1), 1000);
        }
        return () => clearTimeout(timer);
    }, [success, countdown]);

    const validateUrl = (url) => {
        try {
            if (!url) return true; // Allow empty URL
            new URL(url);
            return true;
        } catch (e) {
            return false;
        }
    };

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;

        if (name === 'eventLogo') {
            setFormData(prev => ({ ...prev, [name]: value }));
            if (value && !validateUrl(value)) {
                setLogoError('Please enter a valid URL (e.g., https://example.com/logo.png)');
            } else {
                setLogoError('');
            }
            return;
        }

        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ?
                checked ?
                    [...prev.allowedYears, parseInt(value)] :
                    prev.allowedYears.filter(y => y !== parseInt(value)) :
                type === 'number' ?
                    parseInt(value) :
                    value
        }));
    };

    const handleSubEventChange = (e) => {
        const { name, value } = e.target;
        setNewSubEvent(prev => ({
            ...prev,
            [name]: name === 'fee' ? parseInt(value) : value
        }));
    };

    const addSubEvent = () => {
        if (newSubEvent.name.trim() === '') {
            toast.error('Sub-event name cannot be empty', {
                position: "top-center",
                autoClose: 3000,
                hideProgressBar: false,
                closeOnClick: true,
                pauseOnHover: true,
                draggable: true
            });
            return;
        }
        if (newSubEvent.fee <= 0) {
            toast.error('Fee must be greater than 0', {
                position: "top-center",
                autoClose: 3000,
                hideProgressBar: false,
                closeOnClick: true,
                pauseOnHover: true,
                draggable: true
            });
            return;
        }

        setFormData(prev => ({
            ...prev,
            subEvents: [...prev.subEvents, {
                name: newSubEvent.name.trim(),
                fee: Number(newSubEvent.fee)
            }]
        }));

        setNewSubEvent({ name: '', fee: 0 });
        toast.success('Sub-event added successfully', {
            position: "top-center",
            autoClose: 2000,
            hideProgressBar: false,
            closeOnClick: true,
            pauseOnHover: true,
            draggable: true
        });
    };

    const removeSubEvent = (index) => {
        setFormData(prev => ({
            ...prev,
            subEvents: prev.subEvents.filter((_, i) => i !== index)
        }));
        toast.info('Sub-event removed', {
            position: "top-center",
            autoClose: 2000,
            hideProgressBar: false,
            closeOnClick: true,
            pauseOnHover: true,
            draggable: true
        });
    };

    const validateForm = () => {
        if (!formData.eventName.trim()) {
            toast.error('Event name is required', {
                position: "top-center",
                autoClose: 3000,
                hideProgressBar: false,
                closeOnClick: true,
                pauseOnHover: true,
                draggable: true
            });
            return false;
        }
        if (!formData.eventDescription.trim()) {
            toast.error('Event description is required', {
                position: "top-center",
                autoClose: 3000,
                hideProgressBar: false,
                closeOnClick: true,
                pauseOnHover: true,
                draggable: true
            });
            return false;
        }
        if (formData.eventLogo && !validateUrl(formData.eventLogo)) {
            toast.error('Please enter a valid URL for the event logo', {
                position: "top-center",
                autoClose: 3000,
                hideProgressBar: false,
                closeOnClick: true,
                pauseOnHover: true,
                draggable: true
            });
            return false;
        }
        if (!formData.startDate) {
            toast.error('Start date is required', {
                position: "top-center",
                autoClose: 3000,
                hideProgressBar: false,
                closeOnClick: true,
                pauseOnHover: true,
                draggable: true
            });
            return false;
        }
        if (!formData.endDate) {
            toast.error('End date is required', {
                position: "top-center",
                autoClose: 3000,
                hideProgressBar: false,
                closeOnClick: true,
                pauseOnHover: true,
                draggable: true
            });
            return false;
        }
        if (new Date(formData.endDate) < new Date(formData.startDate)) {
            toast.error('End date must be after start date', {
                position: "top-center",
                autoClose: 3000,
                hideProgressBar: false,
                closeOnClick: true,
                pauseOnHover: true,
                draggable: true
            });
            return false;
        }
        if (formData.allowedYears.length === 0) {
            toast.error('Please select at least one allowed year', {
                position: "top-center",
                autoClose: 3000,
                hideProgressBar: false,
                closeOnClick: true,
                pauseOnHover: true,
                draggable: true
            });
            return false;
        }
        if (formData.type === 'multi' && formData.subEvents.length === 0) {
            toast.error('Please add at least one sub-event', {
                position: "top-center",
                autoClose: 3000,
                hideProgressBar: false,
                closeOnClick: true,
                pauseOnHover: true,
                draggable: true
            });
            return false;
        }
        if (formData.type === 'single' && formData.registrationFee <= 0) {
            toast.error('Registration fee must be greater than 0', {
                position: "top-center",
                autoClose: 3000,
                hideProgressBar: false,
                closeOnClick: true,
                pauseOnHover: true,
                draggable: true
            });
            return false;
        }

        return true;
    };

    const handleYearChange = (e) => {
        const { value, checked } = e.target;
        const year = parseInt(value);

        setFormData(prev => ({
            ...prev,
            allowedYears: checked
                ? [...prev.allowedYears, year]
                : prev.allowedYears.filter(y => y !== year)
        }));
    };

    /*
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validateForm()) {
            return;
        }

        setIsLoading(true);
        try {
            const response = await axios.post('/api/forms/create', formData);
            setFormLink(`http://localhost:3000/form/${response.data.formLink}`);
            setSuccess(true);
            setCountdown(10);

        } catch (error) {
            console.error('Error creating form:', error);
            toast.error('Failed to create form. Please try again.', {
                position: "top-center",
                autoClose: 3000,
                hideProgressBar: false,
                closeOnClick: true,
                pauseOnHover: true,
                draggable: true
            });
        } finally {
            setIsLoading(false);
        }
    };
    */

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validateForm()) {
            return;
        }

        setIsLoading(true);
        try {
            // Generate random form link (UUID v4 format)
            const randomFormLink = crypto.randomUUID();
            const fullFormLink = `http://localhost:3000/form/${randomFormLink}`;

            // Include the formLink in the formData
            const formDataWithLink = {
                ...formData,
                formLink: randomFormLink  // Just the UUID part
            };

            const response = await axios.post('/api/forms/create', formDataWithLink);

            setFormLink(fullFormLink);  // Store the complete URL for display
            setSuccess(true);
            setCountdown(10);

        } catch (error) {
            console.error('Error creating form:', error);
            toast.error('Failed to create form. Please try again.', {
                position: "top-center",
                autoClose: 3000,
                hideProgressBar: false,
                closeOnClick: true,
                pauseOnHover: true,
                draggable: true
            });
        } finally {
            setIsLoading(false);
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    const resetForm = () => {
        setFormData({
            eventName: '',
            eventDescription: '',
            eventLogo: '',
            type: 'single',
            fields: ['name', 'hallticket', 'classSection'],
            allowedYears: [],
            registrationFee: 0,
            subEvents: [],
            startDate: '',
            endDate: ''
        });
        setNewSubEvent({ name: '', fee: 0 });
        setSuccess(false);
        setFormLink('');
        setCountdown(10);
    };

    return (
        <div className="container">
            <h2>Create New Registration Form</h2>
            {success ? (
                <div className="alert alert-success position-relative">
                    <h4>Form Created Successfully!</h4>
                    <p>Share this link with participants:</p>
                    <div className="input-group mb-3">
                        <input
                            type="text"
                            className="form-control"
                            value={formLink}
                            readOnly
                        />
                        <button
                            className="btn btn-outline-secondary"
                            onClick={() => {
                                navigator.clipboard.writeText(formLink);
                                toast.info('Link copied to clipboard');
                            }}
                        >
                            Copy
                        </button>
                    </div>
                    <button
                        className="btn btn-primary mt-2"
                        onClick={resetForm}
                    >
                        Create Another Form
                    </button>
                </div>
            ) : (
                <form onSubmit={handleSubmit} noValidate>
                    <div className="mb-3">
                        <label className="form-label">Event Name*</label>
                        <input
                            type="text"
                            className="form-control"
                            name="eventName"
                            value={formData.eventName}
                            onChange={handleChange}
                            required
                            pattern=".*\S+.*"
                            title="Event name cannot be empty"
                        />
                    </div>

                    <div className="mb-3">
                        <label className="form-label">Event Description*</label>
                        <textarea
                            className="form-control"
                            name="eventDescription"
                            value={formData.eventDescription}
                            onChange={handleChange}
                            required
                            minLength="10"
                        />
                    </div>

                    <div className="mb-3">
                        <label className="form-label">Event Logo URL</label>
                        <input
                            type="url"  // This provides basic browser validation
                            className={`form-control ${logoError ? 'is-invalid' : ''}`}
                            name="eventLogo"
                            value={formData.eventLogo}
                            onChange={handleChange}
                            placeholder="https://example.com/logo.png"
                            pattern="https?://.+"  // Requires http:// or https://
                        />
                        {logoError && <div className="invalid-feedback">{logoError}</div>}
                        <small className="text-muted">
                            Leave blank if no logo. Must include http:// or https://
                        </small>
                    </div>

                    <div className="mb-3">
                        <label className="form-label">Event Type</label>
                        <select
                            className="form-select"
                            name="type"
                            value={formData.type}
                            onChange={handleChange}
                        >
                            <option value="single">Single Event</option>
                            <option value="multi">Event with Sub-Events</option>
                        </select>
                    </div>

                    <div className="mb-3">
                        <label className="form-label">Allowed Years*</label>
                        <div className="d-flex gap-3">
                            {[1, 2, 3, 4].map(year => (
                                <div key={year} className="form-check">
                                    <input
                                        className="form-check-input"
                                        type="checkbox"
                                        id={`year-${year}`}
                                        value={year}
                                        checked={formData.allowedYears.includes(year)}
                                        onChange={handleYearChange}
                                    />
                                    <label className="form-check-label" htmlFor={`year-${year}`}>
                                        Year {year}
                                    </label>
                                </div>
                            ))}
                        </div>
                        {formData.allowedYears.length === 0 && (
                            <small className="text-danger">Please select at least one year</small>
                        )}
                    </div>

                    <div className="row mb-3">
                        <div className="col-md-6">
                            <label className="form-label">Start Date*</label>
                            <input
                                type="date"
                                className="form-control"
                                name="startDate"
                                value={formData.startDate}
                                onChange={handleChange}
                                required
                            />
                        </div>
                        <div className="col-md-6">
                            <label className="form-label">End Date*</label>
                            <input
                                type="date"
                                className="form-control"
                                name="endDate"
                                value={formData.endDate}
                                onChange={handleChange}
                                required
                            />
                        </div>
                        <div className="col-12 mt-2">
                            <small className="text-muted">
                                {formData.startDate || formData.endDate ? (
                                    `Event period: ${formatDate(formData.startDate)} to ${formatDate(formData.endDate)}`
                                ) : (
                                    'Please select start and end dates'
                                )}
                            </small>
                        </div>
                    </div>

                    {formData.type === 'single' && (
                        <div className="mb-3">
                            <label className="form-label">Registration Fee</label>
                            <input
                                type="number"
                                className="form-control"
                                name="registrationFee"
                                value={formData.registrationFee}
                                onChange={handleChange}
                                min="0"
                            />
                        </div>
                    )}

                    {formData.type === 'multi' && (
                        <div className="mb-3">
                            <h5>Sub Events*</h5>
                            <div className="row mb-3">
                                <div className="col-md-5">
                                    <input
                                        type="text"
                                        className="form-control"
                                        placeholder="Sub Event Name*"
                                        name="name"
                                        value={newSubEvent.name}
                                        onChange={handleSubEventChange}
                                        required={formData.type === 'multi'}
                                    />
                                </div>
                                <div className="col-md-5">
                                    <input
                                        type="number"
                                        className="form-control"
                                        placeholder="Fee*"
                                        name="fee"
                                        value={newSubEvent.fee}
                                        onChange={handleSubEventChange}
                                        min="0"
                                        required={formData.type === 'multi'}
                                    />
                                </div>
                                <div className="col-md-2">
                                    <button
                                        type="button"
                                        className="btn btn-primary w-100"
                                        onClick={addSubEvent}
                                    >
                                        Add
                                    </button>
                                </div>
                            </div>

                            {formData.subEvents.length > 0 ? (
                                <ul className="list-group">
                                    {formData.subEvents.map((subEvent, index) => (
                                        <li key={index} className="list-group-item d-flex justify-content-between align-items-center">
                                            {subEvent.name} - ₹{subEvent.fee}
                                            <button
                                                type="button"
                                                className="btn btn-danger btn-sm"
                                                onClick={() => removeSubEvent(index)}
                                            >
                                                Remove
                                            </button>
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <div className="alert alert-warning">
                                    No sub-events added yet
                                </div>
                            )}
                        </div>
                    )}

                    <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={
                            isLoading ||
                            !formData.eventName ||
                            !formData.eventDescription ||
                            formData.allowedYears.length === 0 ||
                            !formData.startDate ||
                            !formData.endDate ||
                            (formData.type === 'multi' &&
                                (formData.subEvents.length === 0 ||
                                    formData.subEvents.some(subEvent => !subEvent.name.trim() || subEvent.fee <= 0)
                                )
                            ) ||
                            (formData.type === 'single' && formData.registrationFee <= 0)
                        }
                    >
                        {isLoading ? (
                            <>
                                <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                Creating...
                            </>
                        ) : (
                            'Create Form'
                        )}
                    </button>
                </form>
            )}
            <ToastContainer />
        </div>
    );
};

export default AdminFormCreator;

/*
import React, { useState } from 'react';
import axios from 'axios';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const AdminFormCreator = () => {
    const [form, setForm] = useState({
        eventName: '',
        eventDescription: '',
        eventLogo: '',
        eventStartDate: '',
        eventEndDate: '',
        registrationFee: '',
        fields: []
    });

    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});
    const fieldOptions = ['name', 'hallticket', 'year', 'sem', 'classSection'];

    const validateForm = () => {
        const newErrors = {};
        const currentDate = new Date();
        currentDate.setHours(0, 0, 0, 0); // Remove time part for date comparison

        // Event Name validation
        if (!form.eventName.trim()) {
            newErrors.eventName = 'Event name is required';
        } else if (form.eventName.length > 50) {
            newErrors.eventName = 'Event name must be less than 50 characters';
        }

        // Date validations
        if (!form.eventStartDate) {
            newErrors.eventStartDate = 'Start date is required';
        } else if (new Date(form.eventStartDate) < currentDate) {
            newErrors.eventStartDate = 'Start date must be today or in the future';
        }

        if (!form.eventEndDate) {
            newErrors.eventEndDate = 'End date is required';
        } else if (new Date(form.eventEndDate) < new Date(form.eventStartDate)) {
            newErrors.eventEndDate = 'End date must be after start date';
        }

        // Registration fee validation
        if (form.registrationFee === '') {
            newErrors.registrationFee = 'Registration fee is required';
        } else if (isNaN(form.registrationFee) || Number(form.registrationFee) < 0) {
            newErrors.registrationFee = 'Registration fee must be a positive number';
        }

        // Fields validation
        if (form.fields.length === 0) {
            newErrors.fields = 'At least one field must be selected';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleCheckboxChange = (field) => {
        setForm(prev => ({
            ...prev,
            fields: prev.fields.includes(field)
                ? prev.fields.filter(f => f !== field)
                : [...prev.fields, field]
        }));
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setForm(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validateForm()) {
            return;
        }

        setLoading(true);
        try {
            const res = await axios.post('/api/forms/create', {
                ...form,
                registrationFee: Number(form.registrationFee)
            });

            toast.success(
                <div>
                    <p>Form created successfully!</p>
                    <p>Access it here: <a
                        href={`${window.location.origin}${res.data.formLink}`}
                        className="underline"
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ color: '#2563eb' }}
                    >
                        Form Link
                    </a></p>
                </div>,
                { autoClose: false }
            );

            // Reset form after successful submission
            setForm({
                eventName: '',
                eventDescription: '',
                eventLogo: '',
                eventStartDate: '',
                eventEndDate: '',
                registrationFee: '',
                fields: []
            });
        } catch (error) {
            console.error('Form submission error:', error);
            toast.error(error.response?.data?.message || 'Error creating form. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const styles = {
        formContainer: {
            maxWidth: '800px',
            margin: '2rem auto',
            padding: '2rem',
            backgroundColor: '#fff',
            borderRadius: '0.5rem',
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)'
        },
        formTitle: {
            fontSize: '1.5rem',
            fontWeight: '600',
            marginBottom: '1.5rem',
            color: '#1a202c',
            textAlign: 'center'
        },
        formGroup: {
            marginBottom: '1.25rem'
        },
        label: {
            display: 'block',
            marginBottom: '0.5rem',
            fontWeight: '500',
            color: '#4a5568'
        },
        input: {
            width: '100%',
            padding: '0.75rem',
            fontSize: '1rem',
            border: '1px solid #e2e8f0',
            borderRadius: '0.375rem',
            transition: 'border-color 0.2s, box-shadow 0.2s',
            outline: 'none'
        },
        inputFocus: {
            borderColor: '#4299e1',
            boxShadow: '0 0 0 3px rgba(66, 153, 225, 0.5)'
        },
        inputError: {
            borderColor: '#f56565'
        },
        errorText: {
            color: '#f56565',
            fontSize: '0.875rem',
            marginTop: '0.25rem'
        },
        checkboxContainer: {
            display: 'flex',
            flexWrap: 'wrap',
            gap: '1rem',
            marginTop: '0.5rem'
        },
        checkboxItem: {
            display: 'flex',
            alignItems: 'center'
        },
        checkbox: {
            marginRight: '0.5rem',
            width: '1.125rem',
            height: '1.125rem',
            accentColor: '#4299e1'
        },
        submitButton: {
            width: '100%',
            padding: '0.75rem',
            fontSize: '1rem',
            fontWeight: '600',
            color: '#fff',
            backgroundColor: '#4299e1',
            border: 'none',
            borderRadius: '0.375rem',
            cursor: 'pointer',
            transition: 'background-color 0.2s',
            marginTop: '1.25rem',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center'
        },
        submitButtonHover: {
            backgroundColor: '#3182ce'
        },
        submitButtonLoading: {
            backgroundColor: '#a0aec0',
            cursor: 'not-allowed'
        },
        spinner: {
            marginRight: '0.5rem',
            animation: 'spin 1s linear infinite'
        }
    };

    return (
        <div style={{ padding: '1.25rem', backgroundColor: '#f7fafc', minHeight: '100vh' }}>
            <ToastContainer position="top-right" autoClose={5000} />
            <div style={styles.formContainer}>
                <h1 style={styles.formTitle}>Create New Event Form</h1>
                <form onSubmit={handleSubmit}>
<div style={styles.formGroup}>
    <label htmlFor="eventName" style={styles.label}>
        Event Name <span style={{ color: '#f56565' }}>*</span>
    </label>
    <input
        type="text"
        id="eventName"
        name="eventName"
        placeholder="Enter event name"
        value={form.eventName}
        onChange={handleInputChange}
        style={{
            ...styles.input,
            ...(errors.eventName ? styles.inputError : {}),
            ':focus': styles.inputFocus
        }}
    />
    {errors.eventName && <span style={styles.errorText}>{errors.eventName}</span>}
</div>

<div style={styles.formGroup}>
    <label htmlFor="eventDescription" style={styles.label}>Event Description</label>
    <textarea
        id="eventDescription"
        name="eventDescription"
        placeholder="Enter event description"
        value={form.eventDescription}
        onChange={handleInputChange}
        style={{
            ...styles.input,
            minHeight: '6rem',
            resize: 'vertical',
            ':focus': styles.inputFocus
        }}
    />
</div>

<div style={styles.formGroup}>
    <label htmlFor="eventLogo" style={styles.label}>Event Logo URL</label>
    <input
        type="url"
        id="eventLogo"
        name="eventLogo"
        placeholder="https://example.com/logo.png"
        value={form.eventLogo}
        onChange={handleInputChange}
        style={{
            ...styles.input,
            ':focus': styles.inputFocus
        }}
    />
</div>

<div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
    <div style={styles.formGroup}>
        <label htmlFor="eventStartDate" style={styles.label}>
            Start Date <span style={{ color: '#f56565' }}>*</span>
        </label>
        <input
            type="date"
            id="eventStartDate"
            name="eventStartDate"
            value={form.eventStartDate}
            onChange={handleInputChange}
            min={new Date().toISOString().split('T')[0]}
            style={{
                ...styles.input,
                ...(errors.eventStartDate ? styles.inputError : {}),
                ':focus': styles.inputFocus
            }}
        />
        {errors.eventStartDate && <span style={styles.errorText}>{errors.eventStartDate}</span>}
    </div>

    <div style={styles.formGroup}>
        <label htmlFor="eventEndDate" style={styles.label}>
            End Date <span style={{ color: '#f56565' }}>*</span>
        </label>
        <input
            type="date"
            id="eventEndDate"
            name="eventEndDate"
            value={form.eventEndDate}
            onChange={handleInputChange}
            min={form.eventStartDate || new Date().toISOString().split('T')[0]}
            style={{
                ...styles.input,
                ...(errors.eventEndDate ? styles.inputError : {}),
                ':focus': styles.inputFocus
            }}
        />
        {errors.eventEndDate && <span style={styles.errorText}>{errors.eventEndDate}</span>}
    </div>
</div>

<div style={styles.formGroup}>
    <label htmlFor="registrationFee" style={styles.label}>
        Registration Fee (₹) <span style={{ color: '#f56565' }}>*</span>
    </label>
    <input
        type="number"
        id="registrationFee"
        name="registrationFee"
        placeholder="Enter amount"
        value={form.registrationFee}
        onChange={handleInputChange}
        min="0"
        step="0.01"
        style={{
            ...styles.input,
            ...(errors.registrationFee ? styles.inputError : {}),
            ':focus': styles.inputFocus
        }}
    />
    {errors.registrationFee && <span style={styles.errorText}>{errors.registrationFee}</span>}
</div>

<div style={styles.formGroup}>
    <label style={styles.label}>
        Fields to Include <span style={{ color: '#f56565' }}>*</span>
    </label>
    <div style={styles.checkboxContainer}>
        {fieldOptions.map(field => (
            <div key={field} style={styles.checkboxItem}>
                <input
                    type="checkbox"
                    id={field}
                    checked={form.fields.includes(field)}
                    onChange={() => handleCheckboxChange(field)}
                    style={styles.checkbox}
                />
                <label htmlFor={field}>
                    {field.charAt(0).toUpperCase() + field.slice(1).replace(/([A-Z])/g, ' $1')}
                </label>
            </div>
        ))}
    </div>
    {errors.fields && <span style={styles.errorText}>{errors.fields}</span>}
</div>

<button
    type="submit"
    disabled={loading}
    style={{
        ...styles.submitButton,
        ...(loading ? styles.submitButtonLoading : {}),
        ':hover': !loading ? styles.submitButtonHover : {}
    }}
>
    {loading ? (
        <>
            <span style={styles.spinner}>
                <i className="fa fa-spinner fa-spin"></i>
            </span>
            Creating...
        </>
    ) : 'Create Form'}
</button>
                </form >
            </div >
        </div >
    );
};

export default AdminFormCreator;
/*
import React, { useState } from 'react';
import axios from 'axios';

const AdminFormCreator = () => {
    const [form, setForm] = useState({
        eventName: '',
        eventDescription: '',
        eventLogo: '',
        eventDate: '',
        registrationFee: '',
        fields: []
    });

    const fieldOptions = ['name', 'hallticket', 'year', 'sem', 'classSection'];

    const handleCheckboxChange = (field) => {
        setForm(prev => ({
            ...prev,
            fields: prev.fields.includes(field)
                ? prev.fields.filter(f => f !== field)
                : [...prev.fields, field]
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await axios.post('/api/forms/create', form);
            alert(`Form created! Access it here: ${window.location.origin}${res.data.formLink}`);
        } catch (error) {
            alert('Error creating form');
            console.error(error);
        }
    };

    return (
        <div className="max-w-2xl mx-auto p-6 bg-white rounded-lg shadow-md">
            <h1 className="text-2xl font-bold mb-6">Create New Event Form</h1>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                    <label className="block text-sm font-medium">Event Name</label>
                    <input
                        className="w-full p-2 border rounded"
                        placeholder="Event Name"
                        value={form.eventName}
                        onChange={e => setForm({ ...form, eventName: e.target.value })}
                        required
                    />
                </div>

                <div className="space-y-2">
                    <label className="block text-sm font-medium">Event Description</label>
                    <textarea
                        className="w-full p-2 border rounded"
                        placeholder="Event Description"
                        value={form.eventDescription}
                        onChange={e => setForm({ ...form, eventDescription: e.target.value })}
                    />
                </div>

                <div className="space-y-2">
                    <label className="block text-sm font-medium">Event Logo URL</label>
                    <input
                        className="w-full p-2 border rounded"
                        placeholder="Event Logo URL"
                        value={form.eventLogo}
                        onChange={e => setForm({ ...form, eventLogo: e.target.value })}
                    />
                </div>

                <div className="space-y-2">
                    <label className="block text-sm font-medium">Event Date</label>
                    <input
                        type="date"
                        className="w-full p-2 border rounded"
                        value={form.eventDate}
                        onChange={e => setForm({ ...form, eventDate: e.target.value })}
                    />
                </div>

                <div className="space-y-2">
                    <label className="block text-sm font-medium">Registration Fee</label>
                    <input
                        type="number"
                        className="w-full p-2 border rounded"
                        placeholder="Registration Fee"
                        value={form.registrationFee}
                        onChange={e => setForm({ ...form, registrationFee: e.target.value })}
                    />
                </div>

                <div className="space-y-2">
                    <label className="block text-sm font-medium">Fields to Include:</label>
                    <div className="space-y-2">
                        {fieldOptions.map(field => (
                            <div key={field} className="flex items-center">
                                <input
                                    type="checkbox"
                                    id={field}
                                    checked={form.fields.includes(field)}
                                    onChange={() => handleCheckboxChange(field)}
                                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                                />
                                <label htmlFor={field} className="ml-2 block text-sm">
                                    {field}
                                </label>
                            </div>
                        ))}
                    </div>
                </div>

                <button
                    type="submit"
                    className="w-full bg-blue-600 text-white py-2 px-4 rounded hover:bg-blue-700"
                >
                    Create Form
                </button>
            </form>
        </div>
    );
};

export default AdminFormCreator;
*/