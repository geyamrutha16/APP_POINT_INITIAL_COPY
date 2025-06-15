import React, { useState } from 'react';
import axios from 'axios';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const styles = {
    form: {
        display: 'flex',
        flexDirection: 'column',
        gap: '15px',
        marginTop: '30px',
        margin: 'auto',
        padding: '20px',
        borderRadius: '8px',
        boxShadow: '0 0 10px rgba(0, 0, 0, 0.1)',
    },
    input: {
        padding: '10px',
        fontSize: '1rem',
        borderRadius: '4px',
        border: '1px solid #ccc',
    },
    button: {
        padding: '10px 20px',
        fontSize: '1rem',
        color: '#fff',
        backgroundColor: '#007bff',
        border: 'none',
        borderRadius: '4px',
        cursor: 'pointer',
        width: '50%',
        alignSelf: 'center',
    },
    label: {
        fontWeight: 'bold',
    },
};

const InternalEventUploadForm = () => {
    const [formData, setFormData] = useState({
        eventName: '',
        eventDate: '',
        points: '',
        participationList: null,
        certificateTemplate: null,
    });

    const handleChange = (e) => {
        const { name, value, files } = e.target;
        if (files) {
            setFormData({ ...formData, [name]: files[0] });
        } else {
            setFormData({ ...formData, [name]: value });
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const data = new FormData();
        data.append('eventName', formData.eventName);
        data.append('eventDate', formData.eventDate);
        data.append('points', formData.points);
        data.append('participationList', formData.participationList); // ✅ fixed
        data.append('certificateTemplate', formData.certificateTemplate); // ✅ fixed

        try {
            await axios.post('http://localhost:5000/api/internal-events/upload', data);
            toast.success('🎉 Internal event uploaded successfully!');
            setFormData({
                eventName: '',
                eventDate: '',
                points: '',
                participationList: null,
                certificateTemplate: null,
            });
            document.getElementById('internal-event-form').reset();
        } catch (err) {
            console.error(err);
            toast.error('❌ Failed to upload event!');
        }
    };


    return (
        <>
            <form id="internal-event-form" onSubmit={handleSubmit} style={styles.form}>
                <h2>Upload Internal Event</h2>

                <label style={styles.label}>Event Name:</label>
                <input
                    type="text"
                    name="eventName"
                    onChange={handleChange}
                    value={formData.eventName}
                    required
                    style={styles.input}
                />

                <label style={styles.label}>Event Date:</label>
                <input
                    type="date"
                    name="eventDate"
                    onChange={handleChange}
                    value={formData.eventDate}
                    required
                    style={styles.input}
                />

                <label style={styles.label}>Points:</label>
                <input
                    type="number"
                    name="points"
                    onChange={handleChange}
                    value={formData.points}
                    required
                    style={styles.input}
                />

                <label style={styles.label}>Participation List (PDF/Scan):</label>
                <input
                    type="file"
                    name="participationList"
                    accept=".pdf,.png,.jpg,.jpeg"
                    onChange={handleChange}
                    required
                    style={styles.input}
                />

                <label style={styles.label}>Certificate Template (JPG/PNG):</label>
                <input
                    type="file"
                    name="certificateTemplate"
                    accept=".jpg,.jpeg,.png"
                    onChange={handleChange}
                    required
                    style={styles.input}
                />

                <button type="submit" style={styles.button}>Upload</button>
            </form>
            <ToastContainer position="top-right" autoClose={3000} />
        </>
    );
};

export default InternalEventUploadForm;
