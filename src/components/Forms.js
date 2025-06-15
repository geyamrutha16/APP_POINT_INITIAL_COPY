import React, { useState, useEffect, useRef } from 'react';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const Forms = ({ fetchPastForms }) => {

    const [formData, setFormData] = useState({
        hallticket_number: '',
        student_name: '',
        sem: '',
        section: '',
        certificates: [{ file: null, eventType: "", pointsAdded: "" }]
    });

    const fileInputRefs = useRef([]);
    const [loading, setLoading] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const [uploadingIndex, setUploadingIndex] = useState(null);

    const resetForm = () => {
        setFormData({
            hallticket_number: '',
            student_name: '',
            sem: '',
            section: '',
            certificates: [{ file: null, eventType: "", pointsAdded: "" }]
        });
        // Clear all file inputs
        if (fileInputRefs.current) {
            fileInputRefs.current.forEach(ref => {
                if (ref) ref.value = '';
            });
            fileInputRefs.current = [];
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prevData) => ({
            ...prevData,
            [name]: value,
        }));
    };

    const addCertificate = (e) => {
        e.preventDefault();
        const lastCertificate = formData.certificates[formData.certificates.length - 1];

        if (!lastCertificate || !lastCertificate.file || !lastCertificate.eventType) {
            toast.error("Please fill all certificate fields before adding another certificate.");
            return;
        }

        setFormData({
            ...formData,
            certificates: [...formData.certificates, { file: null, eventType: "" }]
        });
    };

    const handleEventTypeChange = (index, value) => {
        const newCertificates = [...formData.certificates];
        newCertificates[index].eventType = value;

        setFormData(prev => ({
            ...prev,
            certificates: newCertificates,
        }));
    };

    const handlePointsChange = (index, value) => {
        console.log(`Updating points for certificate ${index} to ${value}`); // Debug log
        const updatedCertificates = [...formData.certificates];
        updatedCertificates[index].pointsAdded = value;
        setFormData({
            ...formData,
            certificates: updatedCertificates,
        });
    };

    const deleteCertificateField = () => {
        if (formData.certificates.length > 1) {
            setFormData({
                ...formData,
                certificates: formData.certificates.slice(0, -1),
            });
        } else {
            toast.error("You must have at least one certificate field.");
        }
    };

    const removeFile = (index) => {
        const newCertificates = [...formData.certificates];
        newCertificates[index].file = null;

        setFormData({
            ...formData,
            certificates: newCertificates
        });

        if (fileInputRefs.current[index]) {
            fileInputRefs.current[index].value = null;
        }

        toast.info("File removed. You can upload a new one.");
    };

    const validateForm = (formData) => {
        if (!formData.hallticket_number || !formData.student_name || !formData.sem || !formData.section) {
            toast.error('Please fill all the fields.');
            return false;
        }

        const incompleteCertificates = formData.certificates.some(cert => !cert.file || !cert.eventType || !cert.pointsAdded);
        if (incompleteCertificates) {
            toast.error('Please complete all certificate fields.');
            return false;
        }

        return true;
    };

    const handleFileChange = async (index, file) => {
        if (!file) {
            toast.error("⚠️ Please select a file.");
            return;
        }

        // ✅ Allow only PDF or JPEG images
        const allowedTypes = ["image/jpeg", "image/jpg", "image/png"];
        if (!allowedTypes.includes(file.type)) {
            toast.error("❌ Invalid file type. Only PNG and JPEG images are allowed.");
            if (fileInputRefs.current[index]) {
                fileInputRefs.current[index].value = '';
            }
            return;
        }

        setUploadingIndex(index);

        const newCertificates = [...formData.certificates];
        newCertificates[index] = {
            ...newCertificates[index],
            file,
            eventType: newCertificates[index]?.eventType || ""
        };

        setFormData({ ...formData, certificates: newCertificates });

        try {
            setIsUploading(true);
            await simulateFileUpload(file);
            setIsUploading(false);
            toast.success("✅ File uploaded successfully!");
            console.log('File uploaded successfully');
        } catch (error) {
            setIsUploading(false);
            console.error('Error uploading file:', error);
            toast.error("❌ Upload failed. Please try again.");
            if (fileInputRefs.current[index]) {
                fileInputRefs.current[index].value = '';
            }
        } finally {
            setUploadingIndex(null);
        }
    };

    const simulateFileUpload = (file) => {
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve();
            }, 3000);
        });
    };

    const handleSubmit = async (e) => {
        console.log("Form data before submission:", formData);
        setLoading(true);
        e.preventDefault();

        // Validation
        if (formData.hallticket_number.length !== 10) {
            setLoading(false);
            toast.error("Please enter a valid hallticket number.");
            return;
        }

        const nameRegex = /^[A-Za-z\s]+$/;
        if (!nameRegex.test(formData.student_name)) {
            setLoading(false);
            toast.error("Name should not contain digits or special characters.");
            return;
        }

        if (!formData.hallticket_number || !formData.student_name || !formData.sem || !formData.section) {
            setLoading(false);
            toast.error("Please fill all the fields.");
            return;
        }

        const allowedTypes = ["image/png", "image/jpeg", "image/png"];

        const incompleteCertificates = formData.certificates.some((cert) => {
            if (!cert.file) {
                toast.error("Please upload a file for all certificates.");
                return true;
            }
            if (!allowedTypes.includes(cert.file.type)) {
                toast.error(`Invalid file type (${cert.file.type}). Only PNG and JPEG files are allowed.`);
                return true;
            }
            if (!cert.eventType) {
                toast.error("Please select an event type for all certificates.");
                return true;
            }
            if (!cert.pointsAdded) {
                toast.error("Please select points for all certificates.");
                return true;
            }
            return false;
        });

        if (incompleteCertificates) {
            setLoading(false);
            return;
        }

        try {
            // Upload files to Cloudinary
            const uploadPromises = formData.certificates.map((cert) => {
                const data = new FormData();
                data.append("file", cert.file);
                data.append("upload_preset", "app_points");
                data.append("cloud_name", "geyamrutha");

                return fetch("https://api.cloudinary.com/v1_1/geyamrutha/image/upload", {
                    method: "POST",
                    body: data,
                })
                    .then((res) => res.json())
                    .then((cloudinaryData) => {
                        if (cloudinaryData.secure_url) {
                            return {
                                eventType: cert.eventType,
                                file: cloudinaryData.secure_url,
                                pointsAdded: cert.pointsAdded || "",
                            };
                        } else {
                            throw new Error("Failed to upload file.");
                        }
                    });
            });

            const uploadedUrls = await Promise.all(uploadPromises);
            console.log("Uploaded URLs:", uploadedUrls);

            const submissionData = {
                hallticket_number: formData.hallticket_number,
                student_name: formData.student_name,
                sem: formData.sem,
                section: formData.section,
                certificates: uploadedUrls.map((cert) => ({
                    fileUrl: cert.file,
                    eventType: cert.eventType,
                    pointsAdded: cert.pointsAdded || "",
                })),
            };
            console.log("Submission data:", submissionData);

            const response = await fetch("http://localhost:5000/api/operator/approval", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(submissionData),
            });

            const result = await response.json();
            console.log("API response:", result);

            if (response.ok) {
                toast.success("Form submitted successfully!");
                resetForm();
            } else {
                toast.error(result.message || "Submission failed. Please try again.");
                setLoading(false);
                return;
            }

        } catch (error) {
            console.error("Form submission error:", error);
            toast.error("An error occurred while submitting the form.");
        } finally {
            setLoading(false);
        }
    };

    {/*
    const handleSubmit = async (e) => {
        console.log("Form data before submission:", formData); // Debug log
        setLoading(true);
        e.preventDefault();

        // Validation
        if (formData.hallticket_number.length !== 10) {
            setLoading(false);
            toast.error("Please enter a valid hallticket number.");
            return;
        }

        const nameRegex = /^[A-Za-z\s]+$/;
        if (!nameRegex.test(formData.student_name)) {
            setLoading(false);
            toast.error("Name should not contain digits or special characters.");
            return;
        }

        if (!formData.hallticket_number || !formData.student_name || !formData.sem || !formData.section) {
            setLoading(false);
            toast.error("Please fill all the fields.");
            return;
        }

        const incompleteCertificates = formData.certificates.some((cert) => {
            if (!cert.file) {
                toast.error("Please upload a file for all certificates.");
                return true;
            }
            if (!cert.eventType) {
                toast.error("Please select an event type for all certificates.");
                return true;
            }
            if (!cert.pointsAdded) {
                toast.error("Please select points for all certificates.");
                return true;
            }
            return false;
        });

        if (incompleteCertificates) {
            setLoading(false);
            return;
        }

        try {
            // Upload files to Cloudinary
            const uploadPromises = formData.certificates.map((cert) => {
                const data = new FormData();
                data.append("file", cert.file);
                data.append("upload_preset", "app_points");
                data.append("cloud_name", "geyamrutha");

                return fetch("https://api.cloudinary.com/v1_1/geyamrutha/image/upload", {
                    method: "POST",
                    body: data,
                })
                    .then((res) => res.json())
                    .then((cloudinaryData) => {
                        if (cloudinaryData.secure_url) {
                            return {
                                eventType: cert.eventType,
                                file: cloudinaryData.secure_url,
                                pointsAdded: cert.pointsAdded || "", // Ensure this matches the field name
                            };
                        } else {
                            throw new Error("Failed to upload file.");
                        }
                    });
            });

            const uploadedUrls = await Promise.all(uploadPromises);
            console.log("Uploaded URLs:", uploadedUrls); // Debug log

            // Prepare submission data
            const submissionData = {
                hallticket_number: formData.hallticket_number,
                student_name: formData.student_name,
                sem: formData.sem,
                section: formData.section,
                certificates: uploadedUrls.map((cert) => ({
                    fileUrl: cert.file,
                    eventType: cert.eventType,
                    pointsAdded: cert.pointsAdded || "", // Ensure this matches the field name
                })),
            };
            console.log("Submission data:", submissionData); // Debug log

            // Submit data to the server
            const response = await fetch("http://localhost:5000/api/operator/approval", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(submissionData),
            });

            const result = await response.json();
            console.log("API response:", result); // Debug log

            if (response.ok) {
                toast.success("Form submitted successfully!");
                resetForm();
            } else {
                toast.error(result.message || "Submission failed. Please try again.");
                setLoading(false);
                return;
            }

        } catch (error) {
            console.error("Form submission error:", error);
            toast.error("An error occurred while submitting the form.");
        } finally {
            setLoading(false);
        }
    };
    */}

    return (
        <div>
            <h2>Approval Form</h2>
            <form onSubmit={handleSubmit} style={styles.form}>
                <label htmlFor="hallticket_number" style={styles.label}>HallTicket Number</label>
                <input
                    type="text"
                    name="hallticket_number"
                    placeholder=". . . ."
                    value={formData.hallticket_number}
                    onChange={handleChange}
                    style={styles.input}
                />

                <label htmlFor="student_name" style={styles.label}>Student Name</label>
                <input
                    type="text"
                    name="student_name"
                    placeholder=". . . ."
                    value={formData.student_name}
                    onChange={handleChange}
                    style={styles.input}
                />

                <div className="form-group">
                    <label htmlFor="academic_year" style={styles.label}>Current Semester</label>
                    <select
                        className="form-control"
                        id="sem"
                        name="sem"
                        value={formData.sem}
                        onChange={handleChange}
                        style={{ marginBlock: "10px" }}
                    >
                        <option value="">. . . .</option>
                        <option value="1-1">1-1</option>
                        <option value="1-2">1-2</option>
                        <option value="2-1">2-1</option>
                        <option value="2-2">2-2</option>
                        <option value="3-1">3-1</option>
                        <option value="3-2">3-2</option>
                        <option value="4-1">4-1</option>
                        <option value="4-2">4-2</option>
                    </select>
                </div>

                <div className="form-group">
                    <label htmlFor="section" style={styles.label}>Section</label>
                    <select
                        className="form-control"
                        id="section"
                        name="section"
                        value={formData.section}
                        onChange={handleChange}
                        style={{ marginBottom: "10px" }} // Changed to marginBottom for consistency
                    >
                        <option value="">. . . .</option>
                        <option value="CSE-A">CSE-A</option>
                        <option value="CSE-B">CSE-B</option>
                        <option value="CSE-C">CSE-C</option>
                        <option value="CSE-D">CSE-D</option>
                        <option value="CSM">CSM</option>
                    </select>
                </div>

                <label htmlFor="certificates" style={styles.label}>Upload Certificates</label>

                {formData.certificates.map((certificate, index) => (
                    <div key={index} style={{ marginBottom: "20px", borderBottom: "1px solid #ccc", paddingBottom: "10px" }}>
                        <label style={{ marginRight: "10px" }}>Certificate File:</label>
                        <input
                            type="file"
                            ref={el => (fileInputRefs.current[index] = el)}
                            onChange={(e) => handleFileChange(index, e.target.files[0])}
                            disabled={uploadingIndex === index}
                        />
                        {uploadingIndex === index ? (
                            <span style={{ marginLeft: "10px", color: "green", fontWeight: "bold" }}>
                                <i className="fa fa-spinner fa-spin"></i> Uploading...
                            </span>
                        ) : certificate.file ? (
                            <>
                                <button
                                    type="button"
                                    onClick={() => removeFile(index)}
                                    style={{ marginLeft: "10px" }}
                                >
                                    Remove File
                                </button>
                                <button
                                    type="button"
                                    style={{ marginLeft: "10px" }}
                                    onClick={() => window.open(URL.createObjectURL(certificate.file), "_blank")}
                                >
                                    View File
                                </button>
                            </>
                        ) : null}
                        <div style={{ marginTop: "10px" }}>
                            <label style={{ marginRight: "10px" }}>Event Type:</label>
                            <select
                                value={certificate.eventType}
                                onChange={(e) => handleEventTypeChange(index, e.target.value)}
                                className="form-control"
                                style={{ display: "inline-block", width: "200px" }}
                            >
                                <option value="">Select...</option>
                                <option value="INTERNAL">INTERNAL</option>
                                <option value="EXTERNAL">EXTERNAL</option>
                            </select>
                        </div>
                        <div style={{ marginTop: "10px" }}>
                            <label style={{ marginRight: "10px" }}>Points:</label>
                            <select
                                value={certificate.pointsAdded}
                                onChange={(e) => handlePointsChange(index, e.target.value)}
                                className="form-control"
                                style={{ display: "inline-block", width: "200px" }}
                            >
                                <option value="">Select...</option>
                                <option value="2">2</option>
                                <option value="3">3</option>
                                <option value="5">5</option>
                            </select>
                        </div>
                    </div>
                ))}

                <div style={{ marginBottom: "20px" }}>
                    <button
                        type="button"
                        onClick={addCertificate}
                        style={{ marginRight: "10px", width: "200px" }}
                    >
                        Add Certificate
                    </button>

                    {formData.certificates.length > 1 && (
                        <button
                            type="button"
                            onClick={deleteCertificateField}
                            style={{ width: "200px" }}
                        >
                            Delete Certificate
                        </button>
                    )}
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', width: '100%' }}>
                    <button
                        style={{
                            padding: '10px 10px',
                            fontSize: '1rem',
                            color: '#fff',
                            backgroundColor: loading ? "#ff5733" : "#007bff",
                            border: 'none',
                            borderRadius: '4px',
                            cursor: loading ? "not-allowed" : "pointer",
                            width: '150px',
                            margin: '50px',
                            transition: "background-color 0.3s ease-in-out",
                            ...(loading ? {} : { ":hover": { backgroundColor: "#0056b3" } }) // Hover effect
                        }}
                        type="submit"
                        onClick={handleSubmit}
                        disabled={loading}
                    >
                        {loading ? (
                            <span>
                                <i className="fa fa-spinner fa-spin"></i> Submitting...
                            </span>
                        ) : "Submit"}
                    </button>
                </div>
            </form>
        </div>
    )
}

const styles = {
    form: {
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
        marginTop: '30px',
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
        width: '300px',
        margingLeft: '1000px'
    },
    label: {
        fontWeight: 'bold',
    },
    highlight: {
        backgroundColor: 'yellow',
        fontWeight: 'bold'
    }


};

export default Forms;

/*<label htmlFor="certificates" style={styles.label}>Upload Certificates</label>
                {
                    formData.certificates.length === 0 && (
                        <div style={{ marginBottom: "10px" }}>
                            <label style={{ marginRight: "10px" }}>Certificate File:</label>
                            <input
                                type="file"
                                ref={(el) => (fileInputRefs.current[0] = el)} // Ensure proper assignment
                                onChange={(e) => handleFileChange(0, e.target.files[0])}
                                key={0} // Ensure React properly tracks the element
                            />


                            {formData.certificates[0]?.file && (
                                <button onClick={() => removeFile(0)}>Remove File</button>
                            )}
                            <button
                                style={{ marginLeft: "10px" }}
                                onClick={() => window.open(formData.certificates[0].file, "_blank")} // Open file in new tab
                            >
                                View File
                            </button>
                            <br /><br />
                            <label style={{ marginRight: "10px" }}>Event Type:</label>
                            <select
                                value={formData.certificates[0]?.eventType || ""}
                                onChange={(e) => handleEventTypeChange(0, e.target.value)}
                                className="form-control"
                                style={{ display: "inline-block", width: "200px" }}
                            >
                                <option value="">Select...</option>
                                <option value="INTERNAL">INTERNAL</option>
                                <option value="EXTERNAL">EXTERNAL</option>
                            </select>
                            <br /><br />

                            <label style={{ marginRight: "10px" }}>Points:</label>
                            <select
                                value={formData.certificates[0]?.pointsAdded || ""}
                                onChange={(e) => handlePointsChange(0, e.target.value)}
                                className="form-control"
                                style={{ display: "inline-block", width: "200px" }}
                            >
                                <option value="">Select...</option>
                                <option value="2">2</option>
                                <option value="3">3</option>
                                <option value="5">5</option>
                            </select>
                        </div>
                    )}

                {formData.certificates.map((certificate, index) => (
                    <div key={index} style={{ marginBottom: "20px", borderBottom: "1px solid #ccc", paddingBottom: "10px" }}>
                        <label style={{ marginRight: "10px" }}>Certificate File:</label>
                        <input
                            type="file"
                            ref={el => (fileInputRefs.current[index] = el)}
                            onChange={(e) => handleFileChange(index, e.target.files[0])}
                            key={index}
                        />
                        {certificate.file && (
                            <button onClick={() => removeFile(index)}>Remove File</button>
                        )}
                        <br /><br />

                        <label style={{ marginRight: "10px" }}>Event Type:</label>
                        <select
                            value={certificate.eventType}
                            onChange={(e) => handleEventTypeChange(index, e.target.value)}
                            className="form-control"
                            style={{ display: "inline-block", width: "200px" }}
                        >
                            <option value="">Select...</option>
                            <option value="INTERNAL">INTERNAL</option>
                            <option value="EXTERNAL">EXTERNAL</option>
                        </select>
                        <br /><br />
                        <label style={{ marginRight: "10px" }}>Points:</label>
                        <select
                            value={certificate.pointsAdded}
                            onChange={(e) => handlePointsChange(index, e.target.value)}
                            className="form-control"
                            style={{ display: "inline-block", width: "200px" }}
                        >
                            <option value="">Select...</option>
                            <option value="2">2</option>
                            <option value="3">3</option>
                            <option value="5">5</option>
                        </select>
                    </div>
                ))}

                <button type="button" onClick={addCertificate} style={{ marginRight: "10px", width: "200px" }}>
                    Add Certificate
                </button>

                {formData.certificates.length > 1 && (
                    <button type="button" onClick={deleteCertificateField} style={{ width: "200px", marginRight: "10px" }}>
                        Delete Certificate
                    </button>
                )}*/

