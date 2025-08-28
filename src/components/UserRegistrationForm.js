import React, { useEffect, useState } from 'react';
import axios from 'axios';

const UserRegistrationForm = ({ formId }) => {
    const [form, setForm] = useState(null);
    const [data, setData] = useState({
        name: '',
        hallticket: '',
        year: '',
        sem: '',
        classSection: '',
        transactionId: '',
        selectedSubEvents: [],
    });
    const [fee, setFee] = useState(0);
    const [status, setStatus] = useState('');

    useEffect(() => {
        axios.get(`/api/forms/${formId}`)
            .then(res => {
                setForm(res.data);
            })
            .catch(err => {
                console.error('Error loading form', err);
                setStatus('Error loading form.');
            });
    }, [formId]);

    useEffect(() => {
        if (form?.type === 'multi') {
            const total = form.subEvents
                .filter(se => data.selectedSubEvents.includes(se.name))
                .reduce((sum, se) => sum + se.fee, 0);
            setFee(total);
        } else if (form?.type === 'single') {
            setFee(form.registrationFee);
        }
    }, [data.selectedSubEvents, form]);

    const handleChange = e => {
        setData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSubEventToggle = name => {
        setData(prev => ({
            ...prev,
            selectedSubEvents: prev.selectedSubEvents.includes(name)
                ? prev.selectedSubEvents.filter(n => n !== name)
                : [...prev.selectedSubEvents, name]
        }));
    };

    const handleSubmit = async e => {
        e.preventDefault();
        if (!form.allowedYears.includes(Number(data.year))) {
            return alert('You are not allowed to register based on your year.');
        }
        if (Number(data.sem) !== form.sem) {
            return alert('Semester not eligible for this event.');
        }

        try {
            const res = await axios.post(`/api/forms/${formId}/submit`, {
                ...data,
                selectedSubEvents: form.type === 'multi' ? data.selectedSubEvents : [],
                totalAmount: fee
            });
            setStatus('Registered successfully!');
        } catch (err) {
            setStatus(err.response?.data?.message || 'Registration failed.');
        }
    };

    if (!form) return <p className="text-center py-10">Loading form...</p>;

    return (
        <div className="max-w-2xl mx-auto bg-white shadow-md rounded p-6 mt-10">
            <h2 className="text-2xl font-bold text-blue-700 mb-4">{form.eventName}</h2>
            <p className="text-gray-600 mb-4">{form.eventDescription}</p>
            <div>
                <img src={form.eventLogo} />
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
                {['name', 'hallticket', 'year', 'sem', 'classSection', 'transactionId'].map(field => (
                    form.fields.includes(field) && (
                        <input
                            key={field}
                            name={field}
                            placeholder={field}
                            value={data[field]}
                            onChange={handleChange}
                            className="w-full border p-2 rounded"
                            required
                        />
                    )
                ))}

                {form.type === 'multi' && (
                    <div className="space-y-2">
                        <h3 className="font-semibold">Select Sub Events:</h3>
                        {form.subEvents.map(sub => (
                            <label key={sub.name} className="flex gap-2 items-center">
                                <input
                                    type="checkbox"
                                    checked={data.selectedSubEvents.includes(sub.name)}
                                    onChange={() => handleSubEventToggle(sub.name)}
                                />
                                {sub.name} (₹{sub.fee})
                            </label>
                        ))}
                    </div>
                )}

                <div>
                    <strong>Total Fee: ₹{fee}</strong>
                </div>

                <button type="submit" className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700">
                    Register
                </button>
            </form>

            {status && <p className="mt-4 text-center text-red-600 font-semibold">{status}</p>}
        </div>
    );
};

export default UserRegistrationForm;
