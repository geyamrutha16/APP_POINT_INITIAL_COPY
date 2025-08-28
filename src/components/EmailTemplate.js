import React from 'react';

const EmailTemplate = ({ formTitle, responseData, confirmationNumber }) => {
    return (
        <div style={{
            maxWidth: '600px',
            margin: '0 auto',
            fontFamily: 'Arial, sans-serif',
            color: '#1f2937'
        }}>
            {/* Header */}
            <div style={{
                backgroundColor: '#1d4ed8',
                color: 'white',
                padding: '30px',
                textAlign: 'center',
                borderRadius: '8px 8px 0 0'
            }}>
                <h1 style={{ margin: 0, fontSize: '24px' }}>🎉 Registration Confirmed</h1>
                <p style={{ margin: '10px 0 0 0', opacity: 0.9 }}>
                    Thank you for registering for {formTitle}
                </p>
            </div>

            {/* Main Content */}
            <div style={{ padding: '30px', backgroundColor: 'white' }}>
                {/* Confirmation Number */}
                <div style={{
                    backgroundColor: '#f0f9ff',
                    borderLeft: '4px solid #1d4ed8',
                    padding: '15px',
                    marginBottom: '25px'
                }}>
                    <p style={{ margin: 0, fontWeight: 'bold' }}>
                        Your confirmation number: <span style={{ color: '#1d4ed8' }}>{confirmationNumber}</span>
                    </p>
                </div>

                {/* Response Data */}
                <div style={{ marginBottom: '30px' }}>
                    <h2 style={{
                        color: '#1d4ed8',
                        fontSize: '20px',
                        margin: '0 0 15px 0',
                        paddingBottom: '10px',
                        borderBottom: '1px solid #e5e7eb'
                    }}>
                        Registration Details
                    </h2>
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: '1fr 1fr',
                        gap: '15px'
                    }}>
                        {Object.entries(responseData).map(([key, value]) => (
                            <div key={key}>
                                <p style={{
                                    margin: '0 0 5px 0',
                                    fontSize: '14px',
                                    color: '#6b7280'
                                }}>
                                    {key}
                                </p>
                                <p style={{
                                    margin: 0,
                                    fontWeight: '500',
                                    wordBreak: 'break-word'
                                }}>
                                    {value || '-'}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Notes */}
                <div style={{
                    backgroundColor: '#fffbeb',
                    border: '1px solid #fcd34d',
                    borderRadius: '8px',
                    padding: '20px',
                    marginBottom: '25px'
                }}>
                    <h3 style={{
                        color: '#92400e',
                        margin: '0 0 12px 0',
                        fontSize: '18px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px'
                    }}>
                        📝 Important Notes
                    </h3>
                    <ul style={{ margin: '0', paddingLeft: '20px', color: '#92400e' }}>
                        <li style={{ marginBottom: '8px' }}>Please save this email for your records</li>
                        <li style={{ marginBottom: '8px' }}>Bring a valid ID on the event day</li>
                        <li style={{ marginBottom: '8px' }}>Registration fee is non-refundable</li>
                        <li>Contact us if you have any questions</li>
                    </ul>
                </div>

                {/* Contact Information */}
                <div style={{
                    backgroundColor: '#f8fafc',
                    border: '1px solid #cbd5e1',
                    borderRadius: '8px',
                    padding: '20px',
                    textAlign: 'center'
                }}>
                    <h3 style={{ color: '#334155', margin: '0 0 12px 0', fontSize: '18px' }}>
                        📞 Need Help?
                    </h3>
                    <p style={{ margin: '0', color: '#64748b' }}>
                        Contact our support team at <strong>support@events.com</strong>
                        <br />
                        or call us at <strong>+91 9876543210</strong>
                    </p>
                </div>
            </div>

            {/* Footer */}
            <div style={{
                backgroundColor: '#1f2937',
                color: '#d1d5db',
                padding: '20px',
                textAlign: 'center',
                fontSize: '14px'
            }}>
                <p style={{ margin: '0 0 8px 0' }}>
                    Thank you for registering! We look forward to seeing you at the event.
                </p>
                <p style={{ margin: '0', opacity: '0.7' }}>
                    © 2024 Event Management System. All rights reserved.
                </p>
            </div>
        </div>
    );
};

export default EmailTemplate;