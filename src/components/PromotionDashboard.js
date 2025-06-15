import React, { useContext, useState, useEffect } from 'react';
import axios from 'axios';
import * as XLSX from 'xlsx';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import "../App.css";
import { StudentContext } from "../context/studentContext";

const PromotionDashboard = () => {
    const [selectedYears, setSelectedYears] = useState([]);
    const { students, fetchStudents } = useContext(StudentContext);
    const [selectedSections, setSelectedSections] = useState([]);
    const [search, setSearch] = useState("");
    const [promoting, setPromoting] = useState(false);
    const [exporting, setExporting] = useState(false);
    const [demoting, setDemoting] = useState(null);
    const [activating, setActivating] = useState(null);
    const [filteredStudents, setFilteredStudents] = useState([]);
    const [loading, setLoading] = useState(false);
    const [noRecords, setNoRecords] = useState(false);
    const [buttonsEnabled, setButtonsEnabled] = useState(false);
    const [initialLoad, setInitialLoad] = useState(true);
    const [showInactive, setShowInactive] = useState(false);
    const [showingInactive, setShowingInactive] = useState(false);

    // Check if year is selected to enable buttons
    useEffect(() => {
        setButtonsEnabled(selectedYears.length > 0);
        if (selectedYears.length > 0) {
            setInitialLoad(false);
        }
    }, [selectedYears]);

    // Regular filtered students fetch
    const fetchFilteredStudents = async () => {
        setLoading(true);
        try {
            const response = await axios.get("http://localhost:5000/api/students/getAllStudents", {
                params: {
                    years: selectedYears.join(','),
                    sections: selectedSections.join(','),
                    search,
                },
            });
            if (response.data.students.length === 0) {
                setNoRecords(true);
                toast.error("No records found for the selected filters!");
            } else {
                setFilteredStudents(response.data.students);
                setNoRecords(false);
            }
        } catch (error) {
            console.error("Error fetching students:", error);
            toast.error("Error fetching student records!");
        } finally {
            setLoading(false);
        }
    };

    const demoteStudent = async (id) => {
        try {
            setDemoting(id);
            await axios.put(`http://localhost:5000/api/students/demote/${id}`);
            toast.success("Student deactivated successfully!");
            fetchFilteredStudents();
        } catch (error) {
            console.error("Error demoting student:", error);
            toast.error("Error deactivating student!");
        } finally {
            setDemoting(null);
        }
    };

    const activateStudent = async (id) => {
        try {
            setActivating(id);
            await axios.put(`http://localhost:5000/api/students/activate/${id}`);
            toast.success("Student activated successfully!");
            fetchFilteredStudents();
        } catch (error) {
            console.error("Error activating student:", error);
            toast.error("Error activating student!");
        } finally {
            setActivating(null);
        }
    };

    // Explicit inactive students fetch
    const fetchInactiveStudents = async () => {
        setLoading(true);
        try {
            const response = await axios.get("http://localhost:5000/api/students/getInactiveStudents", {
                params: {
                    years: selectedYears.join(','),
                    sections: selectedSections.join(','),
                    search
                }
            });

            if (response.data.students.length === 0) {
                setNoRecords(true);
                toast.error("No inactive students found for the selected filters!");
            } else {
                setFilteredStudents(response.data.students);
                setNoRecords(false);
                setShowingInactive(true);
            }
        } catch (error) {
            console.error("Error fetching inactive students:", error);
            toast.error("Error fetching inactive student records!");
        } finally {
            setLoading(false);
        }
    };

    // Return to active students
    const returnToActiveStudents = () => {
        setShowingInactive(false);
        fetchFilteredStudents();
    };

    const handleYearChange = (e) => {
        const value = e.target.value;
        setSelectedYears(prev =>
            prev.includes(value) ? prev.filter(year => year !== value) : [...prev, value]
        );
    };

    const handleSectionChange = (e) => {
        const value = e.target.value;
        setSelectedSections(prev =>
            prev.includes(value) ? prev.filter(sec => sec !== value) : [...prev, value]
        );
    };

    const handleSearchChange = (e) => {
        setSearch(e.target.value);
    };

    useEffect(() => {
        fetchFilteredStudents();
    }, [selectedYears, selectedSections, search, showInactive]);

    const handleExport = () => {
        try {
            setExporting(true);
            const exportData = filteredStudents.map((student, index) => ({
                "Serial No": index + 1,
                "Name": student.name,
                "Hallticket Number": student.hallticketNumber,
                "Year": student.year,
                "Semester": student.sem,
                "Section": student.sec,
                "Status": student.status,
            }));

            const worksheet = XLSX.utils.json_to_sheet(exportData);
            const workbook = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(workbook, worksheet, "Students");
            XLSX.writeFile(workbook, "students.xlsx");

            toast.success("Download successful!");
        } catch (error) {
            console.error("Error exporting data:", error);
            toast.error("Error exporting data!");
        } finally {
            setExporting(false);
        }
    };

    const promoteFilteredStudents = async () => {
        try {
            setPromoting(true);
            const studentIds = filteredStudents.map(student => student._id);

            const response = await axios.put("http://localhost:5000/api/students/promoteSelected", {
                studentIds
            });

            if (response.data.message === "Cannot promote students who are already in semester 8") {
                const sem8Students = filteredStudents.filter(s => s.sem === 8);
                toast.error(
                    <div>
                        Cannot promote students in semester 8:
                        <ul>
                            {sem8Students.map(student => (
                                <li key={student._id}>{student.name} (HTNo: {student.hallticketNumber})</li>
                            ))}
                        </ul>
                    </div>,
                    { autoClose: 10000 }
                );
            } else {
                toast.success("Selected students promoted successfully!");
            }

            fetchFilteredStudents();
        } catch (error) {
            if (error.response && error.response.data.message === "Cannot promote students who are already in semester 8") {
                const sem8Students = filteredStudents.filter(s => s.sem === 8);
                toast.error(
                    <div>
                        Cannot promote students in semester 8:
                        <ul>
                            {sem8Students.map(student => (
                                <li key={student._id}>{student.name} (HTNo: {student.hallticketNumber})</li>
                            ))}
                        </ul>
                    </div>,
                    { autoClose: 10000 }
                );
            } else {
                console.error("Error promoting students:", error);
                toast.error("Error promoting students!");
            }
        } finally {
            setPromoting(false);
        }
    };

    return (
        <div style={{ display: 'flex' }}>
            {/* Left Panel: Filters */}
            <div style={{ width: '20%', padding: '20px', backgroundColor: '#D0E3FE', marginRight: "10px", maxHeight: "600px" }}>
                <h2>Filters</h2>
                <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginTop: "20px" }}>
                    <h5>Year</h5>
                    {["1", "2", "3", "4"].map(year => (
                        <label key={year}
                            style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "5px",
                                padding: "5px",
                                borderRadius: "5px",
                                width: "100px",
                                backgroundColor: selectedYears.includes(year) ? "dodgerblue" : "transparent",
                                color: selectedYears.includes(year) ? "#0d6efd" : "black",
                                cursor: "pointer",
                                transition: "0.3s",
                            }}>
                            <input
                                type="checkbox"
                                value={year}
                                onChange={handleYearChange}
                                checked={selectedYears.includes(year)}
                                style={{ accentColor: "#0d6efd" }}
                            />
                            Year {year}
                        </label>
                    ))}
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginTop: "20px" }}>
                    <h5>Section</h5>
                    {["CSE-A", "CSE-B", "CSE-C", "CSE-D", "CSM"].map(sec => (
                        <label key={sec}
                            style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "5px",
                                padding: "5px",
                                borderRadius: "5px",
                                width: "100px",
                                backgroundColor: selectedSections.includes(sec) ? "dodgerblue" : "transparent",
                                color: selectedSections.includes(sec) ? "#0d6efd" : "black",
                                cursor: "pointer",
                                transition: "0.3s",
                            }}>
                            <input
                                type="checkbox"
                                value={sec}
                                onChange={handleSectionChange}
                                checked={selectedSections.includes(sec)}
                                style={{ accentColor: "#0d6efd" }}
                            />
                            {sec}
                        </label>
                    ))}
                </div>
            </div>

            {/* Right Panel: Student Records */}
            <div style={{ width: '95%', padding: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
                    <h2>Student Records</h2>
                    <div style={{ display: 'flex', gap: '10px' }}>
                        <button
                            onClick={showingInactive ? returnToActiveStudents : fetchInactiveStudents}
                            className="btn btn-warning"
                            disabled={!buttonsEnabled}
                        >
                            {showingInactive ? "Show Active Students" : "Show Inactive Students"}
                        </button>
                        <button
                            onClick={promoteFilteredStudents}
                            className="btn btn-success"
                            disabled={promoting || !buttonsEnabled || filteredStudents.some(s => s.sem === 8) || showingInactive}
                        >
                            {promoting ? "Promoting..." : "Promote All Students"}
                        </button>
                    </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
                    <input
                        type="text"
                        placeholder="Search by Name or Hallticket Number"
                        value={search}
                        onChange={handleSearchChange}
                        style={{
                            padding: '8px',
                            flex: 1,
                            marginRight: "30px",
                            borderRadius: "5px",
                            border: "1px solid #ccc",
                            outline: "none",
                        }}
                    />
                    <button
                        onClick={handleExport}
                        className="btn btn-primary"
                        disabled={exporting || !buttonsEnabled}
                    >
                        {exporting ? "Exporting..." : "Export to Excel"}
                    </button>
                </div>

                {loading && <div className="spinner"></div>}

                {initialLoad && !loading && (
                    <div style={{
                        textAlign: "center",
                        fontSize: "18px",
                        color: "#666",
                        marginTop: "50px",
                        padding: "20px",
                        backgroundColor: "#f8f9fa",
                        borderRadius: "8px"
                    }}>
                        Please select a year to view student records
                    </div>
                )}

                {noRecords && !loading && !initialLoad && (
                    <div style={{ textAlign: "center", fontSize: "16px", color: "#666", marginTop: "20px" }}>
                        No records found for the selected filters!
                    </div>
                )}

                {!initialLoad && !noRecords && !loading && (
                    <table style={{ width: '100%', borderCollapse: 'collapse', borderRadius: '8px' }}>
                        <thead style={{ backgroundColor: '#72ABFE', color: 'white' }}>
                            <tr>
                                <th style={{ padding: '12px' }}>Serial No</th>
                                <th style={{ padding: '12px' }}>Name</th>
                                <th style={{ padding: '12px' }}>Hallticket No</th>
                                <th style={{ padding: '12px' }}>Year</th>
                                <th style={{ padding: '12px' }}>Section</th>
                                <th style={{ padding: '12px' }}>Semester</th>
                                <th style={{ padding: '12px' }}>Status</th>
                                <th style={{ padding: '12px' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredStudents.map((student, index) => (
                                <tr
                                    key={student.hallticketNumber}
                                    style={{
                                        backgroundColor: index % 2 === 0 ? '#f8f9fa' : 'white',
                                        ...(student.sem === 8 ? { backgroundColor: '#fff3cd' } : {})
                                    }}
                                >
                                    <td style={{ padding: '12px' }}>{index + 1}</td>
                                    <td style={{ padding: '12px' }}>{student.name}</td>
                                    <td style={{ padding: '12px' }}>{student.hallticketNumber}</td>
                                    <td style={{ padding: '12px' }}>{student.year}</td>
                                    <td style={{ padding: '12px' }}>{student.sec}</td>
                                    <td style={{ padding: '12px' }}>{student.sem}</td>
                                    <td style={{
                                        color: student.status === 'Active' ? 'green' : 'red',
                                        fontWeight: student.sem === 8 ? 'bold' : 'normal',
                                        padding: '12px'
                                    }}>
                                        {student.status}
                                    </td>
                                    <td style={{ padding: '12px' }}>
                                        {student.status === 'Active' ? (
                                            <button
                                                onClick={() => demoteStudent(student._id)}
                                                className="btn btn-danger"
                                                disabled={demoting === student._id}
                                            >
                                                {demoting === student._id ? "Deactivating..." : "Deactivate"}
                                            </button>
                                        ) : (
                                            <button
                                                onClick={() => activateStudent(student._id)}
                                                className="btn btn-success"
                                                disabled={activating === student._id}
                                            >
                                                {activating === student._id ? "Activating..." : "Activate"}
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            <ToastContainer />
        </div>
    );
};

export default PromotionDashboard;
/*
import React, { useContext, useState, useEffect } from 'react';
import axios from 'axios';
import * as XLSX from 'xlsx';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import "../App.css";
import { StudentContext } from "../context/studentContext";

const PromotionDashboard = () => {
    const [selectedYears, setSelectedYears] = useState([]);
    const { students, fetchStudents } = useContext(StudentContext);
    const [selectedSections, setSelectedSections] = useState([]);
    const [search, setSearch] = useState("");
    const [promoting, setPromoting] = useState(false);
    const [exporting, setExporting] = useState(false);
    const [demoting, setDemoting] = useState(null);
    const [filteredStudents, setFilteredStudents] = useState([]);
    const [loading, setLoading] = useState(false);
    const [noRecords, setNoRecords] = useState(false);
    const [buttonsEnabled, setButtonsEnabled] = useState(false);
    const [initialLoad, setInitialLoad] = useState(true);
    const [showInactive, setShowInactive] = useState(false);
    const [showingInactive, setShowingInactive] = useState(false);

    // Check if year is selected to enable buttons
    useEffect(() => {
        setButtonsEnabled(selectedYears.length > 0);
        if (selectedYears.length > 0) {
            setInitialLoad(false);
        }
    }, [selectedYears]);

    // Regular filtered students fetch
    const fetchFilteredStudents = async () => {
        setLoading(true);
        try {
            const response = await axios.get("http://localhost:5000/api/students/getAllStudents", {
                params: {
                    years: selectedYears.join(','),
                    sections: selectedSections.join(','),
                    search,
                },
            });
            if (response.data.students.length === 0) {
                setNoRecords(true);
                toast.error("No records found for the selected filters!");
            } else {
                setFilteredStudents(response.data.students);
                setNoRecords(false);
            }
        } catch (error) {
            console.error("Error fetching students:", error);
            toast.error("Error fetching student records!");
        } finally {
            setLoading(false);
        }
    };

    const demoteStudent = async (id) => {
        try {
            setDemoting(id);
            await axios.put(`http://localhost:5000/api/students/demote/${id}`);
            toast.success("Student deactivated successfully!");
            fetchFilteredStudents();
        } catch (error) {
            console.error("Error demoting student:", error);
            toast.error("Error deactivating student!");
        } finally {
            setDemoting(null);
        }
    };

    // Explicit inactive students fetch
    const fetchInactiveStudents = async () => {
        setLoading(true);
        try {
            const response = await axios.get("http://localhost:5000/api/students/getInactiveStudents", {
                params: {
                    years: selectedYears.join(','),
                    sections: selectedSections.join(','),
                    search
                    // No status param needed since endpoint specifically gets inactive
                }
            });

            if (response.data.students.length === 0) {
                setNoRecords(true);
                toast.error("No inactive students found for the selected filters!");
            } else {
                setFilteredStudents(response.data.students);
                setNoRecords(false);
                setShowingInactive(true); // Mark that we're showing inactive students
            }
        } catch (error) {
            console.error("Error fetching inactive students:", error);
            toast.error("Error fetching inactive student records!");
        } finally {
            setLoading(false);
        }
    };

    // Return to active students
    const returnToActiveStudents = () => {
        setShowingInactive(false);
        fetchFilteredStudents(); // Fetch active students again
    };

    const handleYearChange = (e) => {
        const value = e.target.value;
        setSelectedYears(prev =>
            prev.includes(value) ? prev.filter(year => year !== value) : [...prev, value]
        );
    };

    const handleSectionChange = (e) => {
        const value = e.target.value;
        setSelectedSections(prev =>
            prev.includes(value) ? prev.filter(sec => sec !== value) : [...prev, value]
        );
    };

    const handleSearchChange = (e) => {
        setSearch(e.target.value);
    };

    useEffect(() => {
        fetchFilteredStudents();
    }, [selectedYears, selectedSections, search, showInactive]);

    const handleExport = () => {
        try {
            setExporting(true);
            const exportData = filteredStudents.map((student, index) => ({
                "Serial No": index + 1,
                "Name": student.name,
                "Hallticket Number": student.hallticketNumber,
                "Year": student.year,
                "Semester": student.sem,
                "Section": student.sec,
                "Status": student.status,
            }));

            const worksheet = XLSX.utils.json_to_sheet(exportData);
            const workbook = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(workbook, worksheet, "Students");
            XLSX.writeFile(workbook, "students.xlsx");

            toast.success("Download successful!");
        } catch (error) {
            console.error("Error exporting data:", error);
            toast.error("Error exporting data!");
        } finally {
            setExporting(false);
        }
    };

    const promoteFilteredStudents = async () => {
        try {
            setPromoting(true);
            const studentIds = filteredStudents.map(student => student._id);

            const response = await axios.put("http://localhost:5000/api/students/promoteSelected", {
                studentIds
            });

            if (response.data.message === "Cannot promote students who are already in semester 8") {
                const sem8Students = filteredStudents.filter(s => s.sem === 8);
                toast.error(
                    <div>
                        Cannot promote students in semester 8:
                        <ul>
                            {sem8Students.map(student => (
                                <li key={student._id}>{student.name} (HTNo: {student.hallticketNumber})</li>
                            ))}
                        </ul>
                    </div>,
                    { autoClose: 10000 }
                );
            } else {
                toast.success("Selected students promoted successfully!");
            }

            fetchFilteredStudents();
        } catch (error) {
            if (error.response && error.response.data.message === "Cannot promote students who are already in semester 8") {
                const sem8Students = filteredStudents.filter(s => s.sem === 8);
                toast.error(
                    <div>
                        Cannot promote students in semester 8:
                        <ul>
                            {sem8Students.map(student => (
                                <li key={student._id}>{student.name} (HTNo: {student.hallticketNumber})</li>
                            ))}
                        </ul>
                    </div>,
                    { autoClose: 10000 }
                );
            } else {
                console.error("Error promoting students:", error);
                toast.error("Error promoting students!");
            }
        } finally {
            setPromoting(false);
        }
    };

    return (
        <div style={{ display: 'flex' }}>
            { Left Panel: Filters }
            <div style={{ width: '20%', padding: '20px', backgroundColor: '#D0E3FE', marginRight: "10px", maxHeight: "600px" }}>
                <h2>Filters</h2>
                <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginTop: "20px" }}>
                    <h5>Year</h5>
                    {["1", "2", "3", "4"].map(year => (
                        <label key={year}
                            style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "5px",
                                padding: "5px",
                                borderRadius: "5px",
                                width: "100px",
                                backgroundColor: selectedYears.includes(year) ? "dodgerblue" : "transparent",
                                color: selectedYears.includes(year) ? "#0d6efd" : "black",
                                cursor: "pointer",
                                transition: "0.3s",
                            }}>
                            <input
                                type="checkbox"
                                value={year}
                                onChange={handleYearChange}
                                checked={selectedYears.includes(year)}
                                style={{ accentColor: "#0d6efd" }}
                            />
                            Year {year}
                        </label>
                    ))}
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginTop: "20px" }}>
                    <h5>Section</h5>
                    {["CSE-A", "CSE-B", "CSE-C", "CSE-D", "CSM"].map(sec => (
                        <label key={sec}
                            style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "5px",
                                padding: "5px",
                                borderRadius: "5px",
                                width: "100px",
                                backgroundColor: selectedSections.includes(sec) ? "dodgerblue" : "transparent",
                                color: selectedSections.includes(sec) ? "#0d6efd" : "black",
                                cursor: "pointer",
                                transition: "0.3s",
                            }}>
                            <input
                                type="checkbox"
                                value={sec}
                                onChange={handleSectionChange}
                                checked={selectedSections.includes(sec)}
                                style={{ accentColor: "#0d6efd" }}
                            />
                            {sec}
                        </label>
                    ))}
                </div>
            </div>

            { Right Panel: Student Records }
            <div style={{ width: '95%', padding: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
                    <h2>Student Records</h2>
                    <div style={{ display: 'flex', gap: '10px' }}>
                        <button
                            onClick={fetchInactiveStudents}
                            className="btn btn-warning"
                            disabled={!buttonsEnabled}
                        >
                            {showInactive ? "Show Active Students" : "Show Inactive Students"}
                        </button>
                        <button
                            onClick={promoteFilteredStudents}
                            className="btn btn-success"
                            disabled={promoting || !buttonsEnabled || filteredStudents.some(s => s.sem === 8) || showInactive}
                        >
                            {promoting ? "Promoting..." : "Promote All Students"}
                        </button>
                    </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
                    <input
                        type="text"
                        placeholder="Search by Name or Hallticket Number"
                        value={search}
                        onChange={handleSearchChange}
                        style={{
                            padding: '8px',
                            flex: 1,
                            marginRight: "30px",
                            borderRadius: "5px",
                            border: "1px solid #ccc",
                            outline: "none",
                        }}
                    />
                    <button
                        onClick={handleExport}
                        className="btn btn-primary"
                        disabled={exporting || !buttonsEnabled}
                    >
                        {exporting ? "Exporting..." : "Export to Excel"}
                    </button>
                </div>

                {loading && <div className="spinner"></div>}

                {initialLoad && !loading && (
                    <div style={{
                        textAlign: "center",
                        fontSize: "18px",
                        color: "#666",
                        marginTop: "50px",
                        padding: "20px",
                        backgroundColor: "#f8f9fa",
                        borderRadius: "8px"
                    }}>
                        Please select a year to view student records
                    </div>
                )}

                {noRecords && !loading && !initialLoad && (
                    <div style={{ textAlign: "center", fontSize: "16px", color: "#666", marginTop: "20px" }}>
                        No records found for the selected filters!
                    </div>
                )}

                {!initialLoad && !noRecords && !loading && (
                    <table style={{ width: '100%', borderCollapse: 'collapse', borderRadius: '8px' }}>
                        <thead style={{ backgroundColor: '#72ABFE', color: 'white' }}>
                            <tr>
                                <th style={{ padding: '12px' }}>Serial No</th>
                                <th style={{ padding: '12px' }}>Name</th>
                                <th style={{ padding: '12px' }}>Hallticket No</th>
                                <th style={{ padding: '12px' }}>Year</th>
                                <th style={{ padding: '12px' }}>Section</th>
                                <th style={{ padding: '12px' }}>Semester</th>
                                <th style={{ padding: '12px' }}>Status</th>
                                <th style={{ padding: '12px' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredStudents.map((student, index) => (
                                <tr
                                    key={student.hallticketNumber}
                                    style={{
                                        backgroundColor: index % 2 === 0 ? '#f8f9fa' : 'white',
                                        ...(student.sem === 8 ? { backgroundColor: '#fff3cd' } : {})
                                    }}
                                >
                                    <td style={{ padding: '12px' }}>{index + 1}</td>
                                    <td style={{ padding: '12px' }}>{student.name}</td>
                                    <td style={{ padding: '12px' }}>{student.hallticketNumber}</td>
                                    <td style={{ padding: '12px' }}>{student.year}</td>
                                    <td style={{ padding: '12px' }}>{student.sec}</td>
                                    <td style={{ padding: '12px' }}>{student.sem}</td>
                                    <td style={{
                                        color: student.status === 'Active' ? 'green' : 'red',
                                        fontWeight: student.sem === 8 ? 'bold' : 'normal',
                                        padding: '12px'
                                    }}>
                                        {student.status}
                                    </td>
                                    <td style={{ padding: '12px' }}>
                                        {student.status === 'Active' && (
                                            <button
                                                onClick={() => demoteStudent(student._id)}
                                                className="btn btn-danger"
                                                disabled={demoting === student._id}
                                            >
                                                {demoting === student._id ? "Deactivating..." : "Deactivate"}
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            <ToastContainer />
        </div>
    );
};

export default PromotionDashboard;
/*
import React, { useContext, useState, useEffect } from 'react';
import axios from 'axios';
import * as XLSX from 'xlsx';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import "../App.css";
import { StudentContext } from "../context/studentContext";

const PromotionDashboard = () => {
    const [selectedYears, setSelectedYears] = useState([]);
    const { students, fetchStudents } = useContext(StudentContext);
    const [selectedSections, setSelectedSections] = useState([]);
    const [search, setSearch] = useState("");
    const [promoting, setPromoting] = useState(false);
    const [exporting, setExporting] = useState(false);
    const [demoting, setDemoting] = useState(null);
    const [filteredStudents, setFilteredStudents] = useState([]);
    const [loading, setLoading] = useState(false);
    const [noRecords, setNoRecords] = useState(false);
    const [buttonsEnabled, setButtonsEnabled] = useState(false);
    const [initialLoad, setInitialLoad] = useState(true);

    // Check if year is selected to enable buttons
    useEffect(() => {
        setButtonsEnabled(selectedYears.length > 0);
        if (selectedYears.length > 0) {
            setInitialLoad(false);
        }
    }, [selectedYears]);

    const fetchFilteredStudents = async () => {
        setLoading(true);
        try {
            const response = await axios.get("http://localhost:5000/api/students/getAllStudents", {
                params: {
                    years: selectedYears.join(','),
                    sections: selectedSections.join(','),
                    search,
                },
            });
            if (response.data.students.length === 0) {
                setNoRecords(true);
                toast.error("No records found for the selected filters!");
            } else {
                setFilteredStudents(response.data.students);
                setNoRecords(false);
            }
        } catch (error) {
            console.error("Error fetching students:", error);
            toast.error("Error fetching student records!");
        } finally {
            setLoading(false);
        }
    };

    const demoteStudent = async (id) => {
        try {
            setDemoting(id);
            await axios.put(`http://localhost:5000/api/students/demote/${id}`);
            toast.success("Student deactivated successfully!");
            fetchFilteredStudents();
        } catch (error) {
            console.error("Error demoting student:", error);
            toast.error("Error deactivating student!");
        } finally {
            setDemoting(null);
        }
    };

    const handleYearChange = (e) => {
        const value = e.target.value;
        setSelectedYears(prev =>
            prev.includes(value) ? prev.filter(year => year !== value) : [...prev, value]
        );
    };

    const handleSectionChange = (e) => {
        const value = e.target.value;
        setSelectedSections(prev =>
            prev.includes(value) ? prev.filter(sec => sec !== value) : [...prev, value]
        );
    };

    const handleSearchChange = (e) => {
        setSearch(e.target.value);
    };

    useEffect(() => {
        fetchFilteredStudents();
    }, [selectedYears, selectedSections, search]);

    const handleExport = () => {
        try {
            setExporting(true);
            const exportData = filteredStudents.map((student, index) => ({
                "Serial No": index + 1,
                "Name": student.name,
                "Hallticket Number": student.hallticketNumber,
                "Year": student.year,
                "Semester": student.sem,
                "Section": student.sec,
                "Status": student.status,
            }));

            const worksheet = XLSX.utils.json_to_sheet(exportData);
            const workbook = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(workbook, worksheet, "Students");
            XLSX.writeFile(workbook, "students.xlsx");

            toast.success("Download successful!");
        } catch (error) {
            console.error("Error exporting data:", error);
            toast.error("Error exporting data!");
        } finally {
            setExporting(false);
        }
    };

    // Promote only the filtered students
    const promoteFilteredStudents = async () => {
        try {
            setPromoting(true);
            // Get only the IDs of the filtered students
            const studentIds = filteredStudents.map(student => student._id);

            // Call API to promote only these students
            const response = await axios.put("http://localhost:5000/api/students/promoteSelected", {
                studentIds
            });

            if (response.data.message === "Cannot promote students who are already in semester 8") {
                // Highlight students in semester 8
                const sem8Students = filteredStudents.filter(s => s.sem === 8);
                toast.error(
                    <div>
                        Cannot promote students in semester 8:
                        <ul>
                            {sem8Students.map(student => (
                                <li key={student._id}>{student.name} (HTNo: {student.hallticketNumber})</li>
                            ))}
                        </ul>
                    </div>,
                    { autoClose: 10000 }
                );
            } else {
                toast.success("Selected students promoted successfully!");
            }

            fetchFilteredStudents();
        } catch (error) {
            if (error.response && error.response.data.message === "Cannot promote students who are already in semester 8") {
                const sem8Students = filteredStudents.filter(s => s.sem === 8);
                toast.error(
                    <div>
                        Cannot promote students in semester 8:
                        <ul>
                            {sem8Students.map(student => (
                                <li key={student._id}>{student.name} (HTNo: {student.hallticketNumber})</li>
                            ))}
                        </ul>
                    </div>,
                    { autoClose: 10000 }
                );
            } else {
                console.error("Error promoting students:", error);
                toast.error("Error promoting students!");
            }
        } finally {
            setPromoting(false);
        }
    };

    return (
        <div style={{ display: 'flex' }}>
            <div style={{ width: '20%', padding: '20px', backgroundColor: '#D0E3FE', marginRight: "10px", maxHeight: "600px" }}>
                <h2>Filters</h2>
                <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginTop: "20px" }}>
                    <h5>Year</h5>
                    {["1", "2", "3", "4"].map(year => (
                        <label key={year}
                            style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "5px",
                                padding: "5px",
                                borderRadius: "5px",
                                width: "100px",
                                backgroundColor: selectedYears.includes(year) ? "dodgerblue" : "transparent",
                                color: selectedYears.includes(year) ? "#0d6efd" : "black",
                                cursor: "pointer",
                                transition: "0.3s",
                            }}>
                            <input
                                type="checkbox"
                                value={year}
                                onChange={handleYearChange}
                                checked={selectedYears.includes(year)}
                                style={{ accentColor: "#0d6efd" }}
                            />
                            Year {year}
                        </label>
                    ))}
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginTop: "20px" }}>
                    <h5>Section</h5>
                    {["CSE-A", "CSE-B", "CSE-C", "CSE-D", "CSM"].map(sec => (
                        <label key={sec}
                            style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "5px",
                                padding: "5px",
                                borderRadius: "5px",
                                width: "100px",
                                backgroundColor: selectedSections.includes(sec) ? "dodgerblue" : "transparent",
                                color: selectedSections.includes(sec) ? "#0d6efd" : "black",
                                cursor: "pointer",
                                transition: "0.3s",
                            }}>
                            <input
                                type="checkbox"
                                value={sec}
                                onChange={handleSectionChange}
                                checked={selectedSections.includes(sec)}
                                style={{ accentColor: "#0d6efd" }}
                            />
                            {sec}
                        </label>
                    ))}
                </div>
            </div>

            <div style={{ width: '95%', padding: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
                    <h2>Student Records</h2>
                    <button
                        onClick={promoteFilteredStudents}
                        className="btn btn-success"
                        disabled={promoting || !buttonsEnabled || filteredStudents.some(s => s.sem === 8)}
                    >
                        {promoting ? "Promoting..." : "Promote All Students"}
                    </button>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
                    <input
                        type="text"
                        placeholder="Search by Name or Hallticket Number"
                        value={search}
                        onChange={handleSearchChange}
                        style={{
                            padding: '8px',
                            flex: 1,
                            marginRight: "30px",
                            borderRadius: "5px",
                            border: "1px solid #ccc",
                            outline: "none",
                        }}
                    />
                    <button
                        onClick={handleExport}
                        className="btn btn-primary"
                        disabled={exporting || !buttonsEnabled}
                    >
                        {exporting ? "Exporting..." : "Export to Excel"}
                    </button>
                </div>

                {loading && <div className="spinner"></div>}

                {initialLoad && !loading && (
                    <div style={{
                        textAlign: "center",
                        fontSize: "18px",
                        color: "#666",
                        marginTop: "50px",
                        padding: "20px",
                        backgroundColor: "#f8f9fa",
                        borderRadius: "8px"
                    }}>
                        Please select a year to view student records
                    </div>
                )}

                {noRecords && !loading && !initialLoad && (
                    <div style={{ textAlign: "center", fontSize: "16px", color: "#666", marginTop: "20px" }}>
                        No records found for the selected filters!
                    </div>
                )}

                {!initialLoad && !noRecords && !loading && (
                    <table style={{ width: '100%', borderCollapse: 'collapse', borderRadius: '8px' }}>
                        <thead style={{ backgroundColor: '#72ABFE', color: 'white' }}>
                            <tr>
                                <th style={{ padding: '12px' }}>Serial No</th>
                                <th style={{ padding: '12px' }}>Name</th>
                                <th style={{ padding: '12px' }}>Hallticket No</th>
                                <th style={{ padding: '12px' }}>Year</th>
                                <th style={{ padding: '12px' }}>Section</th>
                                <th style={{ padding: '12px' }}>Semester</th>
                                <th style={{ padding: '12px' }}>Status</th>
                                <th style={{ padding: '12px' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredStudents.map((student, index) => (
                                <tr
                                    key={student.hallticketNumber}
                                    style={{
                                        backgroundColor: index % 2 === 0 ? '#f8f9fa' : 'white',
                                        ...(student.sem === 8 ? { backgroundColor: '#fff3cd' } : {})
                                    }}
                                >
                                    <td>{index + 1}</td>
                                    <td>{student.name}</td>
                                    <td>{student.hallticketNumber}</td>
                                    <td>{student.year}</td>
                                    <td>{student.sec}</td>
                                    <td>{student.sem}</td>
                                    <td style={{
                                        color: student.status === 'active' ? 'red' : 'green',
                                        fontWeight: student.sem === 8 ? 'bold' : 'normal'
                                    }}>
                                        {student.status}
                                    </td>
                                    <td>
                                        <button
                                            onClick={() => demoteStudent(student._id)}
                                            className="btn btn-danger"
                                            disabled={demoting === student._id}
                                        >
                                            {demoting === student._id ? "Deactivating..." : "Deactivate"}
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            <ToastContainer />
        </div>
    );
};

export default PromotionDashboard;
*/
/*
import React, { useContext, useState, useEffect } from 'react';
import axios from 'axios';
import * as XLSX from 'xlsx'; // for Excel export
import { ToastContainer, toast } from 'react-toastify'; // for toast notifications
import 'react-toastify/dist/ReactToastify.css';
import "../App.css";
import { StudentContext } from "../context/studentContext";

const PromotionDashboard = () => {
    const [selectedYears, setSelectedYears] = useState([]);
    const { students, fetchStudents } = useContext(StudentContext);
    const [selectedSections, setSelectedSections] = useState([]);
    const [search, setSearch] = useState("");
    const [promoting, setPromoting] = useState(false);  // Loading for "Promote All" button
    const [exporting, setExporting] = useState(false);  // Loading for "Export to Excel" button
    const [demoting, setDemoting] = useState(null);     // Loading for specific "Demote" button
    const [filteredStudents, setFilteredStudents] = useState([]); // Filtered students based on search and filters
    const [loading, setLoading] = useState(false); // Loading state for fetching students
    const [noRecords, setNoRecords] = useState(false); // No records found state

    const fetchFilteredStudents = async () => {
        setLoading(true);
        try {
            const response = await axios.get("http://localhost:5000/api/students/getAllStudents", {
                params: {
                    years: selectedYears.join(','),
                    sections: selectedSections.join(','),
                    search,
                },
            });
            if (response.data.students.length === 0) {
                setNoRecords(true);
                toast.error("No records found for the selected filters!");
            } else {
                setFilteredStudents(response.data.students); // Set all students (active and inactive)
                setNoRecords(false);
            }
            console.log("Backend response:", response.data.students);
            console.log("Filtered students:", filteredStudents);
        } catch (error) {
            console.error("Error fetching students:", error);
            toast.error("Error fetching student records!");
        } finally {
            setLoading(false);
        }
    };

    // Demote a student (set status to Inactive)
    const demoteStudent = async (id) => {
        try {
            setDemoting(id);  // Start loading for the specific button
            await axios.put(`http://localhost:5000/api/students/demote/${id}`);
            toast.success("Student deactivated successfully!");
            fetchFilteredStudents(); // Refresh the student list
        } catch (error) {
            console.error("Error demoting student:", error);
            toast.error("Error deactivating student!");
        } finally {
            setDemoting(null);  // Reset loading state
        }
    };

    // Handle changes in year filter
    const handleYearChange = (e) => {
        const value = e.target.value;
        setSelectedYears(prev =>
            prev.includes(value) ? prev.filter(year => year !== value) : [...prev, value]
        );
    };

    // Handle changes in section filter
    const handleSectionChange = (e) => {
        const value = e.target.value;
        setSelectedSections(prev =>
            prev.includes(value) ? prev.filter(sec => sec !== value) : [...prev, value]
        );
    };

    // Handle search input change
    const handleSearchChange = (e) => {
        setSearch(e.target.value);
    };

    // Fetch students whenever filters or search changes
    useEffect(() => {
        fetchFilteredStudents();
    }, [selectedYears, selectedSections, search]);

    // Handle Excel Export
    const handleExport = () => {
        try {
            setExporting(true);  // Start loading
            const exportData = filteredStudents.map((student, index) => ({
                "Serial No": index + 1,
                "Name": student.name,
                "Hallticket Number": student.hallticketNumber,
                "Year": student.year,
                "Semester": student.sem,
                "Section": student.sec,
                "Status": student.status,
            }));

            const worksheet = XLSX.utils.json_to_sheet(exportData);
            const workbook = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(workbook, worksheet, "Students");
            XLSX.writeFile(workbook, "students.xlsx");

            toast.success("Download successful!");
        } catch (error) {
            console.error("Error exporting data:", error);
            toast.error("Error exporting data!");
        } finally {
            setExporting(false);  // Stop loading
        }
    };

    // Promote all active students
    const promoteAllStudents = async () => {
        try {
            setPromoting(true);  // Start loading
            await axios.put("http://localhost:5000/api/students/promoteAll");
            toast.success("All active students promoted successfully!");
            fetchFilteredStudents();
        } catch (error) {
            console.error("Error promoting students:", error);
            toast.error("Error promoting students!");
        } finally {
            setPromoting(false);  // Stop loading
        }
    };

    useEffect(() => {
        fetchFilteredStudents();
    }, [selectedYears, selectedSections, search]);

    return (
        <div style={{ display: 'flex' }}>
            {/* Left Panel: Filters 
            <div style={{ width: '20%', padding: '20px', backgroundColor: '#D0E3FE', marginRight: "10px", maxHeight: "600px" }}>
                <h2>Filters</h2>
                <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginTop: "20px" }}>
                    <h5>Year</h5>
                    {["1", "2", "3", "4"].map(year => (
                        <label key={year}
                            style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "5px",
                                padding: "5px",
                                borderRadius: "5px",
                                width: "100px",
                                backgroundColor: selectedYears.includes(year) ? "dodgerblue" : "transparent",
                                color: selectedYears.includes(year) ? "#0d6efd" : "black",
                                cursor: "pointer",
                                transition: "0.3s",
                            }}>
                            <input
                                type="checkbox"
                                value={year}
                                onChange={handleYearChange}
                                checked={selectedYears.includes(year)}
                                style={{ accentColor: "#0d6efd" }}
                            />
                            Year {year}
                        </label>
                    ))}
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginTop: "20px" }}>
                    <h5>Section</h5>
                    {["CSE-A", "CSE-B", "CSE-C", "CSE-D", "CSM"].map(sec => (
                        <label key={sec}
                            style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "5px",
                                padding: "5px",
                                borderRadius: "5px",
                                width: "100px",
                                backgroundColor: selectedSections.includes(sec) ? "dodgerblue" : "transparent",
                                color: selectedSections.includes(sec) ? "#0d6efd" : "black",
                                cursor: "pointer",
                                transition: "0.3s",
                            }}>
                            <input
                                type="checkbox"
                                value={sec}
                                onChange={handleSectionChange}
                                checked={selectedSections.includes(sec)}
                                style={{ accentColor: "#0d6efd" }}
                            />
                            {sec}
                        </label>
                    ))}
                </div>
            </div>

            {/* Right Panel: Student Records 
            <div style={{ width: '95%', padding: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
                    <h2>Student Records</h2>
                    <button onClick={promoteAllStudents} className="btn btn-success" disabled={promoting}>
                        {promoting ? "Promoting..." : "Promote All"}
                    </button>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
                    <input
                        type="text"
                        placeholder="Search by Name or Hallticket Number"
                        value={search}
                        onChange={handleSearchChange}
                        style={{
                            padding: '8px',
                            flex: 1,
                            marginRight: "30px",
                            borderRadius: "5px",
                            border: "1px solid #ccc",
                            outline: "none",
                        }}
                    />
                    <button onClick={handleExport} className="btn btn-primary" disabled={exporting}>
                        {exporting ? "Exporting..." : "Export to Excel"}
                    </button>
                </div>

                {loading && <div className="spinner"></div>}

                {noRecords && !loading && (
                    <div style={{ textAlign: "center", fontSize: "16px", color: "#666", marginTop: "20px" }}>
                        No records found for the selected filters!
                    </div>
                )}

                <table style={{ width: '100%', borderCollapse: 'collapse', borderRadius: '8px' }}>
                    <thead style={{ backgroundColor: '#72ABFE', color: 'white' }}>
                        <tr>
                            <th style={{ padding: '12px' }}>Serial No</th>
                            <th style={{ padding: '12px' }}>Name</th>
                            <th style={{ padding: '12px' }}>Hallticket No</th>
                            <th style={{ padding: '12px' }}>Year</th>
                            <th style={{ padding: '12px' }}>Section</th>
                            <th style={{ padding: '12px' }}>Semester</th>
                            <th style={{ padding: '12px' }}>Status</th>
                            <th style={{ padding: '12px' }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredStudents.map((student, index) => (
                            <tr key={student.hallticketNumber} style={{ backgroundColor: index % 2 === 0 ? '#f8f9fa' : 'white' }}>
                                <td>{index + 1}</td>
                                <td>{student.name}</td>
                                <td>{student.hallticketNumber}</td>
                                <td>{student.year}</td>
                                <td>{student.sec}</td>
                                <td>{student.sem}</td>
                                <td style={{ color: student.status === 'active' ? 'red' : 'green' }}>{student.status}</td>

                                <td>
                                    <button
                                        onClick={() => demoteStudent(student._id)}
                                        className="btn btn-danger"
                                        disabled={demoting === student._id}
                                    >
                                        {demoting === student._id ? "Deactivating..." : "Deactivate"}
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <ToastContainer />
        </div >
    );
};

export default PromotionDashboard;
*/