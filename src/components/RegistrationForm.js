import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import * as XLSX from 'xlsx';
import { toast, ToastContainer } from 'react-toastify';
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
  margin-bottom: 25px;
  text-align: center;
`;

const SearchContainer = styled.div`
  display: flex;
  gap: 15px;
  margin-bottom: 25px;
  flex-wrap: wrap;

  input, select {
    padding: 10px 15px;
    border: 1px solid #ddd;
    border-radius: 4px;
    font-size: 16px;
    flex: 1;
    min-width: 200px;
  }

  button {
    padding: 10px 20px;
    background-color: #3498db;
    color: white;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    font-size: 16px;
    transition: background-color 0.3s;

    &:hover {
      background-color: #2980b9;
    }
  }
`;

const SuggestionList = styled.ul`
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  z-index: 1000;
  background-color: white;
  border: 1px solid #ddd;
  border-radius: 4px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
  max-height: 300px;
  overflow-y: auto;
  margin-top: 4px;
  padding: 0;
  list-style: none;
`;

const SuggestionItem = styled.li`
  padding: 10px 15px;
  cursor: pointer;
  border-bottom: 1px solid #eee;
  &:hover {
    background-color: #f5f5f5;
  }
`;

const SuggestionDate = styled.div`
  font-size: 0.8em;
  color: #666;
`;

const FormList = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 20px;
  margin-top: 20px;
`;

const FormCard = styled.div`
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;

  &:hover {
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  }
`;

const FormHeaderCard = styled.div`
  padding: 15px;
  background-color: #3498db;
  color: white;
  cursor: pointer;
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const FormDetails = styled.div`
  padding: 20px;
  background-color: #f9f9f9;
`;

const DetailItem = styled.p`
  margin-bottom: 10px;
  line-height: 1.5;
`;

const DetailLabel = styled.span`
  font-weight: 600;
  color: #2c3e50;
`;

const SubEventList = styled.ul`
  list-style-type: none;
  padding: 0;
  margin: 10px 0;
`;

const SubEventItem = styled.li`
  padding: 8px 0;
  border-bottom: 1px dashed #ddd;
  display: flex;
  justify-content: space-between;
`;

const ActionButtons = styled.div`
  display: flex;
  gap: 10px;
  margin-top: 15px;
  flex-wrap: wrap;
`;

const Button = styled.button`
  padding: 8px 15px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  transition: background-color 0.3s;

  &.export-all {
    background-color: #2ecc71;
    color: white;

    &:hover {
      background-color: #27ae60;
    }
  }

  &.export-selected {
    background-color: #3498db;
    color: white;

    &:hover {
      background-color: #2980b9;
    }

    &:disabled {
      background-color: #95a5a6;
      cursor: not-allowed;
    }
  }

  &.mark-participants {
    background-color: #9b59b6;
    color: white;

    &:hover {
      background-color: #8e44ad;
    }

    &:disabled {
      background-color: #95a5a6;
      cursor: not-allowed;
    }
  }

  &.download-all {
    background-color: #e67e22;
    color: white;

    &:hover {
      background-color: #d35400;
    }
  }

  &.download-participants {
    background-color: #16a085;
    color: white;

    &:hover {
      background-color: #1abc9c;
    }
  }
`;

const NoFormsMessage = styled.div`
  text-align: center;
  padding: 40px;
  color: #7f8c8d;
  font-size: 18px;
`;

const TableContainer = styled.div`
  overflow-x: auto;
  margin-top: 20px;
`;

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
`;

const TableHeader = styled.thead`
  background-color: #f2f2f2;
`;

const TableRow = styled.tr`
  &:nth-child(even) {
    background-color: #f9f9f9;
  }

  &.participant {
    background-color: #e8f5e9;
  }
`;

const TableCell = styled.td`
  padding: 12px 15px;
  border: 1px solid #ddd;
  text-align: left;
`;

const TableHeaderCell = styled.th`
  padding: 12px 15px;
  border: 1px solid #ddd;
  text-align: left;
  background-color: #3498db;
  color: white;
`;

const StatusBadge = styled.span`
  padding: 3px 8px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;

  &.registered {
    background-color: #fff3e0;
    color: #e65100;
  }

  &.participant {
    background-color: #e8f5e9;
    color: #2e7d32;
  }
`;

const PaginationContainer = styled.div`
  display: flex;
  justify-content: center;
  margin-top: 20px;
  gap: 10px;
`;

const PageButton = styled.button`
  padding: 8px 12px;
  border: 1px solid #ddd;
  background-color: ${props => props.active ? '#3498db' : 'white'};
  color: ${props => props.active ? 'white' : '#333'};
  cursor: pointer;
  border-radius: 4px;

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const SearchInputContainer = styled.div`
  position: relative;
  flex: 1;
`;

const SubEventButtonsContainer = styled.div`
  display: flex;
  gap: 10px;
  margin: 20px 0;
  flex-wrap: wrap;
`;

const SubEventButton = styled.button`
  padding: 8px 15px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.3s;
  background-color: ${props => props.active ? '#3498db' : '#f2f2f2'};
  color: ${props => props.active ? 'white' : '#333'};
  border: 1px solid #ddd;

  &:hover {
    background-color: ${props => props.active ? '#2980b9' : '#e6e6e6'};
  }
`;

const RegistrationForm = () => {
    const [forms, setForms] = useState([]);
    const [selectedParticipants, setSelectedParticipants] = useState({});
    const [expandedFormId, setExpandedFormId] = useState(null);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [searchDate, setSearchDate] = useState('');
    const [viewMode, setViewMode] = useState('cards');
    const [selectedForm, setSelectedForm] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage] = useState(30);
    const [suggestions, setSuggestions] = useState([]);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [selectedSubEvent, setSelectedSubEvent] = useState(null);
    const searchInputRef = useRef(null);

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);

                // Use absolute URL or ensure proper proxy setup
                const apiUrl = process.env.REACT_APP_API_URL || '/api';
                const response = await axios.get(`${apiUrl}/forms/all-with-submissions`, {
                    timeout: 10000 // 10 second timeout
                });

                if (!response.data || !Array.isArray(response.data)) {
                    throw new Error('Invalid response data structure');
                }

                const formsWithProperMaps = response.data.map(form => ({
                    ...form,
                    submissions: form.submissions?.map(sub => ({
                        ...sub,
                        participationStatus: sub.participationStatus || {}
                    })) || [] // Fallback to empty array
                }));

                setForms(formsWithProperMaps);

            } catch (error) {
                console.error('Fetch error:', {
                    error: error.response?.data || error.message,
                    config: error.config,
                    timestamp: new Date()
                });

                toast.error(error.response?.data?.error ||
                    error.response?.data?.message ||
                    'Error fetching forms');
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (searchInputRef.current && !searchInputRef.current.contains(event.target)) {
                setShowSuggestions(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    const getFilteredSubmissions = () => {
        if (!selectedForm) return [];

        let filtered = selectedForm.submissions || [];

        if (selectedSubEvent) {
            filtered = filtered.filter(sub =>
                sub.selectedSubEvents?.includes(selectedSubEvent)
            );
        }

        return filtered;
    };

    const getUniqueSubEvents = () => {
        if (!selectedForm || selectedForm.type !== 'multi') return [];

        const allSubEvents = selectedForm.submissions?.flatMap(sub =>
            sub.selectedSubEvents || []
        ) || [];

        return [...new Set(allSubEvents)];
    };

    const filteredSubmissions = getFilteredSubmissions();
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentSubmissions = filteredSubmissions.slice(indexOfFirstItem, indexOfLastItem);
    const totalPages = Math.ceil(filteredSubmissions.length / itemsPerPage);

    const toggleExpandForm = (formId) => {
        setExpandedFormId(prevId => prevId === formId ? null : formId);
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'Not specified';
        const options = { year: 'numeric', month: 'long', day: 'numeric' };
        return new Date(dateString).toLocaleDateString(undefined, options);
    };

    const toggleParticipant = (formId, hallticket) => {
        setSelectedParticipants(prev => {
            const current = prev[formId] || [];
            const updated = current.includes(hallticket)
                ? current.filter(h => h !== hallticket)
                : [...current, hallticket];
            return { ...prev, [formId]: updated };
        });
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
            setLoading(true);

            const { data } = await axios.patch('/api/forms/mark-participants', {
                formId,
                halltickets,
                isMultiEvent: form.type === 'multi',
                subEvent: selectedSubEvent
            });

            // Update the state with the new data
            setForms(prevForms => prevForms.map(f => {
                if (f._id === formId) {
                    const updatedSubmissions = f.submissions.map(sub => {
                        if (halltickets.includes(sub.hallticketNumber)) {
                            if (form.type === 'multi' && selectedSubEvent) {
                                // Create new object to ensure state updates
                                const participationStatus = {
                                    ...(sub.participationStatus || {}),
                                    [selectedSubEvent]: true
                                };
                                return {
                                    ...sub,
                                    participationStatus
                                };
                            } else {
                                return { ...sub, isParticipant: true };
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
            }));

            setSelectedParticipants(prev => ({ ...prev, [formId]: [] }));
            toast.success(data.message);

        } catch (err) {
            console.error('Mark participants error:', err);
            toast.error(err.response?.data?.message || 'Failed to mark participants');
        } finally {
            setLoading(false);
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

        let data = [];
        if (type === 'all') {
            data = form.submissions;
        } else if (type === 'participants') {
            if (form.type === 'multi') {
                // For multi events, include all submissions where participationStatus has at least one true
                data = form.submissions.filter(sub => {
                    if (!sub.participationStatus) return false;
                    return Object.values(sub.participationStatus).some(status => status);
                });
            } else {
                // For single events, just check isParticipant
                data = form.submissions.filter(s => s.isParticipant);
            }
        } else if (type === 'selected') {
            data = form.submissions.filter(s => selectedParticipants[formId]?.includes(s.hallticketNumber));
        } else if (type === 'subevent' && selectedSubEvent) {
            data = form.submissions.filter(s => s.selectedSubEvents?.includes(selectedSubEvent));
        }

        if (data.length === 0) {
            toast.info(`No ${type === 'all' ? 'registrations' : type === 'participants' ? 'participants' : 'selected participants'} to download`);
            return;
        }

        exportToExcel(data, `${form.eventName}_${type === 'all' ? 'registrations' : type === 'participants' ? 'participants' : type === 'selected' ? 'selected_participants' : selectedSubEvent.toLowerCase().replace(/\s+/g, '_')}`);
    };

    const normalizeDate = (dateStr) => {
        const date = new Date(dateStr);
        return date.toISOString().split('T')[0];
    };

    const handleSearchTermChange = (e) => {
        const value = e.target.value;
        setSearchTerm(value);

        if (value.length > 0) {
            const filtered = forms.filter(form =>
                form.eventName?.toLowerCase().includes(value.toLowerCase())
            );
            setSuggestions(filtered);
            setShowSuggestions(true);
        } else {
            setSuggestions([]);
            setShowSuggestions(false);
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter') {
            handleSearch();
        }
    };

    const handleSearch = (directFormId = null) => {
        if (directFormId) {
            const form = forms.find(f => f._id === directFormId);
            if (form) {
                setSelectedForm(form);
                setViewMode('table');
                setCurrentPage(1);
                setSelectedSubEvent(null);
                setShowSuggestions(false);
                return;
            }
        }

        if (!searchTerm && !searchDate) {
            setSelectedForm(null);
            setViewMode('cards');
            setShowSuggestions(false);
            return;
        }

        const foundForms = forms.filter(form => {
            const nameMatch = searchTerm
                ? form.eventName?.toLowerCase().includes(searchTerm.toLowerCase())
                : true;

            const dateMatch = searchDate
                ? (
                    normalizeDate(form.startDate) <= searchDate &&
                    normalizeDate(form.endDate) >= searchDate
                )
                : true;

            return nameMatch && dateMatch;
        });

        if (foundForms.length > 0) {
            if (foundForms.length === 1) {
                setSelectedForm(foundForms[0]);
                setViewMode('table');
                setCurrentPage(1);
                setSelectedSubEvent(null);
            } else {
                setForms(foundForms);
                setSelectedForm(null);
                setViewMode('cards');
            }
        } else {
            toast.error('No matching events found');
            setSelectedForm(null);
            setViewMode('cards');
        }
        setShowSuggestions(false);
    };

    const resetSearch = () => {
        setSearchTerm('');
        setSearchDate('');
        setSelectedForm(null);
        setViewMode('cards');
        setCurrentPage(1);
        setSuggestions([]);
        setShowSuggestions(false);
        setSelectedSubEvent(null);
    };

    const paginate = (pageNumber) => {
        setCurrentPage(pageNumber);
    };

    const handleSubEventClick = (subEvent) => {
        setSelectedSubEvent(subEvent === selectedSubEvent ? null : subEvent);
        setCurrentPage(1);
    };

    const isParticipant = (submission) => {
        if (!selectedForm) return false;

        if (selectedForm.type === 'multi') {
            if (selectedSubEvent) {
                return submission.participationStatus?.[selectedSubEvent] || false;
            }
            return Object.values(submission.participationStatus || {}).some(status => status);
        }

        return submission.isParticipant || false;
    };

    if (loading) {
        return (
            <FormContainer>
                <div style={{ textAlign: 'center', padding: '40px' }}>
                    <ClipLoader color="#3498db" size={50} />
                    <p>Loading forms...</p>
                </div>
            </FormContainer>
        );
    }

    return (
        <FormContainer>
            <FormHeader>Event Registration Management</FormHeader>

            <SearchContainer>
                <SearchInputContainer ref={searchInputRef}>
                    <input
                        type="text"
                        placeholder="Search by event name..."
                        value={searchTerm}
                        onChange={handleSearchTermChange}
                        onKeyDown={handleKeyDown}
                        onFocus={() => searchTerm.length > 0 && setShowSuggestions(true)}
                        style={{ width: '100%' }}
                    />
                    {showSuggestions && suggestions.length > 0 && (
                        <SuggestionList>
                            {suggestions.map(form => (
                                <SuggestionItem
                                    key={form._id}
                                    onClick={() => {
                                        setSearchTerm(form.eventName);
                                        handleSearch(form._id);
                                    }}
                                >
                                    {form.eventName}
                                    <SuggestionDate>
                                        {formatDate(form.startDate)} to {formatDate(form.endDate)}
                                    </SuggestionDate>
                                </SuggestionItem>
                            ))}
                        </SuggestionList>
                    )}
                </SearchInputContainer>
                <input
                    type="date"
                    placeholder="Search by event date..."
                    value={searchDate}
                    onChange={(e) => setSearchDate(e.target.value)}
                />
                <button onClick={() => handleSearch()}>Search</button>
                {(searchTerm || searchDate) && (
                    <button onClick={resetSearch}>Reset</button>
                )}
            </SearchContainer>

            {selectedForm ? (
                <div>
                    <h2 style={{ marginBottom: '20px' }}>{selectedForm.eventName} - Registrations</h2>
                    <p style={{ color: 'blue' }}><a href={`http://localhost:3000/form/${selectedForm.formLink}`} target='_blank' rel="noopener noreferrer">REGISTRATION FORM</a></p>

                    {selectedForm.type === 'multi' && (
                        <SubEventButtonsContainer>
                            <SubEventButton
                                onClick={() => handleSubEventClick(null)}
                                active={!selectedSubEvent}
                            >
                                All ({selectedForm.submissions?.length || 0})
                            </SubEventButton>

                            {getUniqueSubEvents().map(subEvent => {
                                const count = selectedForm.submissions?.filter(sub =>
                                    sub.selectedSubEvents?.includes(subEvent)
                                ).length || 0;

                                return (
                                    <SubEventButton
                                        key={subEvent}
                                        onClick={() => handleSubEventClick(subEvent)}
                                        active={selectedSubEvent === subEvent}
                                    >
                                        {subEvent} ({count})
                                    </SubEventButton>
                                );
                            })}
                        </SubEventButtonsContainer>
                    )}

                    <ActionButtons>
                        <Button
                            className="download-all"
                            onClick={() => handleDownload(selectedForm._id, 'all')}
                        >
                            Download All Students
                        </Button>
                        <Button
                            className="download-participants"
                            onClick={() => handleDownload(selectedForm._id, 'participants')}
                            disabled={!selectedForm.submissions?.some(s => isParticipant(s))}
                        >
                            Download All Participants
                        </Button>
                        {selectedSubEvent && (
                            <Button
                                className="download-all"
                                onClick={() => handleDownload(selectedForm._id, 'subevent')}
                            >
                                Download {selectedSubEvent} Students
                            </Button>
                        )}
                        <Button
                            className="export-selected"
                            onClick={() => handleDownload(selectedForm._id, 'selected')}
                            disabled={!selectedParticipants[selectedForm._id]?.length}
                        >
                            Export Selected ({selectedParticipants[selectedForm._id]?.length || 0})
                        </Button>
                        <Button
                            className="mark-participants"
                            onClick={(e) => {
                                e.preventDefault();
                                handleMarkAsParticipants(selectedForm._id);
                            }}
                            disabled={!selectedParticipants[selectedForm._id]?.length || loading}
                        >
                            {loading ? (
                                <ClipLoader color="#ffffff" size={15} />
                            ) : (
                                `Mark Selected as Participants (${selectedParticipants[selectedForm._id]?.length || 0})`
                            )}
                        </Button>
                    </ActionButtons>

                    <TableContainer>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHeaderCell>Select</TableHeaderCell>
                                    <TableHeaderCell>Name</TableHeaderCell>
                                    <TableHeaderCell>Hallticket</TableHeaderCell>
                                    <TableHeaderCell>Email</TableHeaderCell>
                                    <TableHeaderCell>Class</TableHeaderCell>
                                    <TableHeaderCell>Year/Sem</TableHeaderCell>
                                    {selectedForm.type === 'multi' && <TableHeaderCell>Events</TableHeaderCell>}
                                    <TableHeaderCell>TXN ID</TableHeaderCell>
                                    <TableHeaderCell>Amount</TableHeaderCell>
                                    <TableHeaderCell>Status</TableHeaderCell>
                                </TableRow>
                            </TableHeader>
                            <tbody>
                                {currentSubmissions.length > 0 ? (
                                    currentSubmissions.map((sub, index) => (
                                        <TableRow key={index} className={isParticipant(sub) ? 'participant' : ''}>
                                            <TableCell>
                                                {!isParticipant(sub) && (
                                                    <input
                                                        type="checkbox"
                                                        checked={selectedParticipants[selectedForm._id]?.includes(sub.hallticketNumber) || false}
                                                        onChange={() => toggleParticipant(selectedForm._id, sub.hallticketNumber)}
                                                        style={{ cursor: 'pointer' }}
                                                    />
                                                )}
                                            </TableCell>
                                            <TableCell>{sub.name}</TableCell>
                                            <TableCell>{sub.hallticketNumber}</TableCell>
                                            <TableCell>{sub.email}</TableCell>
                                            <TableCell>{sub.classSection}</TableCell>
                                            <TableCell>Y{sub.year} S{sub.sem}</TableCell>
                                            {selectedForm.type === 'multi' && (
                                                <TableCell>{sub.selectedSubEvents?.join(', ') || '-'}</TableCell>
                                            )}
                                            <TableCell>{sub.transactionId || '-'}</TableCell>
                                            <TableCell>₹{sub.totalAmount || 0}</TableCell>
                                            <TableCell>
                                                {isParticipant(sub) ? (
                                                    <StatusBadge variant="success" className="participant">
                                                        Participant
                                                    </StatusBadge>
                                                ) : (
                                                    <StatusBadge variant="info" className="registered">
                                                        Registered
                                                    </StatusBadge>
                                                )}
                                            </TableCell>                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={selectedForm.type === 'multi' ? 10 : 9} style={{ textAlign: 'center', padding: '20px' }}>
                                            No registrations found{selectedSubEvent ? ` for ${selectedSubEvent}` : ''}
                                        </TableCell>
                                    </TableRow>
                                )}
                            </tbody>
                        </Table>
                    </TableContainer>

                    {totalPages > 1 && (
                        <PaginationContainer>
                            <PageButton
                                onClick={() => paginate(currentPage - 1)}
                                disabled={currentPage === 1}
                            >
                                Previous
                            </PageButton>

                            {Array.from({ length: totalPages }, (_, i) => i + 1).map(number => (
                                <PageButton
                                    key={number}
                                    onClick={() => paginate(number)}
                                    active={number === currentPage}
                                >
                                    {number}
                                </PageButton>
                            ))}

                            <PageButton
                                onClick={() => paginate(currentPage + 1)}
                                disabled={currentPage === totalPages}
                            >
                                Next
                            </PageButton>
                        </PaginationContainer>
                    )}
                </div>
            ) : forms.length === 0 ? (
                <NoFormsMessage>
                    <i className="bi bi-file-earmark-excel" style={{ fontSize: '48px', marginBottom: '15px' }}></i>
                    <p>No forms available</p>
                </NoFormsMessage>
            ) : null}
            <ToastContainer />
        </FormContainer>
    );
};

export default RegistrationForm;