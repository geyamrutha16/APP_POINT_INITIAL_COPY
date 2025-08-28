import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { ClipLoader } from 'react-spinners';
import styled from 'styled-components';

// Styled components
const FormContainer = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
`;

const FormHeader = styled.h2`
  color: #2c3e50;
  margin-bottom: 10px;
  text-align: center;
`;

const Input = styled.input`
  padding: 10px 15px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 16px;
  width: 100%;
  transition: all 0.3s;

  &:focus {
    border-color: #3498db;
    box-shadow: 0 0 0 2px rgba(52, 152, 219, 0.2);
  }

  &:disabled {
    background-color: #f5f5f5;
  }
`;

const Select = styled.select`
  padding: 10px 15px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 16px;
  width: 100%;
  transition: all 0.3s;

  &:focus {
    border-color: #3498db;
    box-shadow: 0 0 0 2px rgba(52, 152, 219, 0.2);
  }

  &:disabled {
    background-color: #f5f5f5;
  }
`;

const Label = styled.label`
  display: block;
  margin-bottom: 8px;
  font-weight: 500;
  color: #2c3e50;
`;

const FormSection = styled.div`
  background-color: #f9f9f9;
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 20px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
`;

const SectionHeader = styled.h3`
  color: #2c3e50;
  margin-bottom: 20px;
  font-size: 1.25rem;
  display: flex;
  align-items: center;
  gap: 10px;
`;

const SubmitButton = styled.button`
  background-color: #3498db;
  color: white;
  padding: 12px 20px;
  border: none;
  border-radius: 4px;
  font-size: 16px;
  cursor: pointer;
  width: 100%;
  transition: background-color 0.3s;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;

  &:hover {
    background-color: #2980b9;
  }

  &:disabled {
    background-color: #95a5a6;
    cursor: not-allowed;
  }
`;

const CheckboxContainer = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 15px;
`;

const CheckboxLabel = styled.label`
  font-size: 14px;
  color: #2c3e50;
`;

const SubEventItem = styled.label`
  display: flex;
  align-items: center;
  padding: 12px;
  background-color: white;
  border: 1px solid #e0e0e0;
  border-radius: 4px;
  margin-bottom: 8px;
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    border-color: #3498db;
    box-shadow: 0 2px 8px rgba(52, 152, 219, 0.1);
  }
`;

const TotalAmount = styled.div`
  background-color: #e8f4fd;
  padding: 15px;
  border-radius: 4px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 15px;
  font-weight: 600;
  color: #2c3e50;
`;

const ErrorMessage = styled.div`
  background-color: #fdecea;
  color: #d32f2f;
  padding: 15px;
  border-radius: 4px;
  margin-bottom: 20px;
  display: flex;
  align-items: center;
  gap: 10px;
`;

const LoadingContainer = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
`;

const UserForm = () => {
    const { id } = useParams();
    const [state, setState] = useState({
        formConfig: null,
        formData: {
            name: '',
            hallticketNumber: '',
            email: '',
            classSection: '',
            year: '',
            sem: '',
            selectedSubEvents: [],
            transactionId: '',
            isParticipant: false
        },
        loading: false,
        error: null,
        eligibilityError: null
    });

    const { formConfig, formData, loading, error, eligibilityError } = state;

    useEffect(() => {
        const fetchFormConfig = async () => {
            try {
                const response = await axios.get(`http://localhost:5000/api/forms/${id}`);
                setState(prev => ({
                    ...prev,
                    formConfig: response.data,
                    eligibilityError: null
                }));
            } catch (err) {
                console.error('Error fetching form:', err);
                setState(prev => ({
                    ...prev,
                    error: 'Form not found or failed to load'
                }));
                toast.error('Failed to load form details');
            }
        };

        fetchFormConfig();
    }, [id]);

    const updateFormData = (name, value) => {
        setState(prev => ({
            ...prev,
            formData: {
                ...prev.formData,
                [name]: value
            }
        }));

        if (name === 'year' && formConfig?.allowedYears) {
            checkEligibility(value);
        }
    };

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        const newValue = type === 'checkbox' ? checked : value;
        updateFormData(name, newValue);
    };

    const checkEligibility = (selectedYear) => {
        if (!formConfig?.allowedYears) return;

        const yearNum = Number(selectedYear);
        if (!formConfig.allowedYears.includes(yearNum)) {
            const errorMsg = `You are not eligible to register for this event. Only students from years ${formConfig.allowedYears.join(', ')} can participate.`;
            setState(prev => ({
                ...prev,
                eligibilityError: errorMsg
            }));
            toast.error(errorMsg, { autoClose: 5000 });
        } else {
            setState(prev => ({
                ...prev,
                eligibilityError: null
            }));
        }
    };

    const handleSubEventChange = (subEvent, isChecked) => {
        setState(prev => {
            const newSelected = isChecked
                ? [...prev.formData.selectedSubEvents, subEvent]
                : prev.formData.selectedSubEvents.filter(e => e !== subEvent);
            return {
                ...prev,
                formData: {
                    ...prev.formData,
                    selectedSubEvents: newSelected
                }
            };
        });
    };

    const validateForm = () => {
        const requiredFields = [
            { field: 'name', name: 'Full Name' },
            { field: 'hallticketNumber', name: 'Hallticket Number' },
            { field: 'email', name: 'Email' },
            { field: 'classSection', name: 'Class/Section' },
            { field: 'year', name: 'Year' },
            { field: 'sem', name: 'Semester' },
            { field: 'transactionId', name: 'Transaction ID' }
        ];

        const missingFields = requiredFields.filter(f => !formData[f.field]);
        if (missingFields.length > 0) {
            toast.error(`Please fill all required fields: ${missingFields.map(f => f.name).join(', ')}`);
            return false;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
            toast.error('Please enter a valid email address');
            return false;
        }

        if (formData.year < 1 || formData.year > 4) {
            toast.error('Year must be between 1 and 4');
            return false;
        }

        if (formData.sem < 1 || formData.sem > 8) {
            toast.error('Semester must be between 1 and 8');
            return false;
        }

        if (!formData.isParticipant) {
            toast.error('Please confirm your participation by checking the "I confirm" checkbox');
            return false;
        }

        return true;
    };

    const calculateTotalAmount = () => {
        if (!formConfig) return 0;

        let total = formConfig.registrationFee || 0;
        if (formConfig.subEvents && formData.selectedSubEvents.length > 0) {
            formData.selectedSubEvents.forEach(subEventName => {
                const subEvent = formConfig.subEvents.find(se => se.name === subEventName);
                if (subEvent) total += subEvent.fee;
            });
        }
        return total;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (eligibilityError) {
            toast.error(eligibilityError);
            return;
        }

        if (!validateForm()) return;

        setState(prev => ({ ...prev, loading: true }));

        try {
            const payload = {
                ...formData,
                year: Number(formData.year),
                sem: Number(formData.sem),
                totalAmount: calculateTotalAmount()
            };

            const response = await axios.post(`http://localhost:5000/api/forms/${id}/submit`, payload);
            toast.success(response.data.message || 'Registration successful!');

            setState(prev => ({
                ...prev,
                formData: {
                    name: '',
                    hallticketNumber: '',
                    email: '',
                    classSection: '',
                    year: '',
                    sem: '',
                    selectedSubEvents: [],
                    transactionId: '',
                    isParticipant: false
                }
            }));
        } catch (err) {
            console.error(err);
            toast.error(err.response?.data?.message || 'Failed to register. Please try again.');
        } finally {
            setState(prev => ({ ...prev, loading: false }));
        }
    };

    if (error) {
        return (
            <LoadingContainer>
                <ErrorMessage>
                    <i className="bi bi-exclamation-triangle-fill"></i>
                    <p>{error}</p>
                </ErrorMessage>
            </LoadingContainer>
        );
    }

    if (!formConfig) {
        return (
            <LoadingContainer>
                <ClipLoader color="#3498db" size={50} />
            </LoadingContainer>
        );
    }

    return (
        <FormContainer>
            <ToastContainer position="top-center" autoClose={3000} />

            {/* Event Header */}
            <div className="bg-gradient-to-r from-blue-600 to-blue-800 rounded-xl p-8 mb-8 text-white shadow-lg">
                <div className="flex flex-col md:flex-row justify-between items-center gap-6">
                    <div className="bg-white/20 p-2 rounded-full border border-white/30">
                        <img
                            src={formConfig.eventLogo}
                            alt="Event Logo"
                            className="h-20 w-20 object-cover rounded-full border-4 border-white"
                            style={{ width: "100%", height: "150px" }}
                        />
                    </div>
                    <div>
                        <FormHeader>{formConfig.eventName}</FormHeader>
                        <p style={{ color: "#c95ff8", textAlign: "center" }} className="text-blue-100">{formConfig.eventDescription}</p>
                    </div>
                </div>
                <div style={{ color: "#16a085", fontWeight: "bold" }} className="mt-4 flex items-center text-sm bg-white/10 px-4 py-2 rounded-full w-fit">
                    <i className="bi bi-calendar-event mr-2"></i>
                    <span>
                        {new Date(formConfig.startDate).toLocaleDateString()} - {new Date(formConfig.endDate).toLocaleDateString()}
                    </span>
                </div>
            </div>

            {/* Eligibility Error */}
            {eligibilityError && (
                <ErrorMessage>
                    <i className="bi bi-exclamation-triangle-fill"></i>
                    <p>{eligibilityError}</p>
                </ErrorMessage>
            )}

            {/* Registration Form */}
            <form onSubmit={handleSubmit} className="space-y-6" noValidate>
                {/* Personal Information Section */}
                <FormSection>
                    <SectionHeader>
                        <i className="bi bi-person-fill"></i>
                        Personal Information
                    </SectionHeader>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <Label>Full Name *</Label>
                            <Input
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                required
                            />
                        </div>
                        <div>
                            <Label>Hallticket Number *</Label>
                            <Input
                                type="text"
                                name="hallticketNumber"
                                value={formData.hallticketNumber}
                                onChange={handleChange}
                                required
                            />
                        </div>
                        <div>
                            <Label>Email *</Label>
                            <Input
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                required
                            />
                        </div>
                        <div>
                            <Label>Class/Section *</Label>
                            <Input
                                type="text"
                                name="classSection"
                                value={formData.classSection}
                                onChange={handleChange}
                                required
                            />
                        </div>
                    </div>
                </FormSection>

                {/* Academic Information Section */}
                <FormSection>
                    <SectionHeader>
                        <i className="bi bi-book-fill"></i>
                        Academic Information
                    </SectionHeader>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <Label>Year *</Label>
                            <Select
                                name="year"
                                value={formData.year}
                                onChange={handleChange}
                                required
                            >
                                <option value="">Select Year</option>
                                <option value="1">1</option>
                                <option value="2">2</option>
                                <option value="3">3</option>
                                <option value="4">4</option>
                            </Select>
                        </div>
                        <div>
                            <Label>Semester *</Label>
                            <Select
                                name="sem"
                                value={formData.sem}
                                onChange={handleChange}
                                required
                            >
                                <option value="">Select Semester</option>
                                <option value="1">1</option>
                                <option value="2">2</option>
                                <option value="3">3</option>
                                <option value="4">4</option>
                                <option value="5">5</option>
                                <option value="6">6</option>
                                <option value="7">7</option>
                                <option value="8">8</option>
                            </Select>
                        </div>
                    </div>
                </FormSection>

                {/* Sub-events Section */}
                {formConfig.type === 'multi' && formConfig.subEvents?.length > 0 && (
                    <FormSection>
                        <SectionHeader>
                            <i className="bi bi-list-check"></i>
                            Event Options
                        </SectionHeader>
                        <p className="text-sm text-gray-600 mb-4">Select the sub-events you want to participate in:</p>
                        <div className="space-y-3">
                            {formConfig.subEvents.map(subEvent => (
                                <SubEventItem key={subEvent.name}>
                                    <input
                                        type="checkbox"
                                        className="h-4 w-4 text-blue-600"
                                        disabled={!!eligibilityError}
                                        checked={formData.selectedSubEvents.includes(subEvent.name)}
                                        onChange={(e) => handleSubEventChange(subEvent.name, e.target.checked)}
                                    />
                                    <div className="ml-3">
                                        <span className="block text-sm font-medium">{subEvent.name}</span>
                                        <span className="text-xs text-gray-500">₹{subEvent.fee}</span>
                                    </div>
                                </SubEventItem>
                            ))}
                        </div>
                    </FormSection>
                )}

                {/* Payment Information Section */}
                <FormSection>
                    <SectionHeader>
                        <i className="bi bi-credit-card-fill"></i>
                        Payment Information
                    </SectionHeader>
                    <div>
                        <Label>Transaction ID *</Label>
                        <Input
                            type="text"
                            name="transactionId"
                            value={formData.transactionId}
                            onChange={handleChange}
                            required
                            disabled={!!eligibilityError}
                        />
                    </div>
                    <TotalAmount>
                        <span>Total Amount:</span>
                        <span>₹{calculateTotalAmount()}</span>
                    </TotalAmount>
                </FormSection>

                {/* Confirmation Section */}
                <FormSection>
                    <CheckboxContainer>
                        <input
                            type="checkbox"
                            id="isParticipant"
                            name="isParticipant"
                            checked={formData.isParticipant}
                            onChange={handleChange}
                            disabled={!!eligibilityError}
                            className="h-4 w-4 text-blue-600"
                        />
                        <CheckboxLabel htmlFor="isParticipant">
                            I confirm that I will be participating in this event.
                        </CheckboxLabel>
                    </CheckboxContainer>
                </FormSection>

                {/* Submit Button */}
                <SubmitButton type="submit" disabled={loading || !!eligibilityError}>
                    {loading ? (
                        <ClipLoader size={20} color="#fff" />
                    ) : (
                        <>
                            <i className="bi bi-check-circle-fill"></i>
                            Submit Registration
                        </>
                    )}
                </SubmitButton>
            </form>
        </FormContainer>
    );
};

export default UserForm;