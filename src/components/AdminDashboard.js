import React, { useState, useEffect } from 'react';
import axios from 'axios';
import * as XLSX from 'xlsx';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import "../App.css";
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";

const AdminDashboard = () => {
    const [students, setStudents] = useState([]);
    const [selectedYears, setSelectedYears] = useState([]);
    const [selectedSections, setSelectedSections] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(false);
    const [noRecords, setNoRecords] = useState(false);

    // Fetch students based on selected filters
    const fetchStudents = async () => {
        setLoading(true);
        try {
            const response = await axios.get("http://localhost:5000/api/students/getStudents", {
                params: {
                    years: selectedYears.join(','),
                    sections: selectedSections.join(','),
                    search,
                },
            });

            console.log("API Response:", response.data); // Debug log

            if (!response.data.students || response.data.students.length === 0) {
                setNoRecords(true);
                setStudents([]);
                toast.error("No records found for the selected filters!");
            } else {
                setStudents(response.data.students);
                setNoRecords(false);
            }
        } catch (error) {
            console.error("Error fetching students:", error);
            toast.error("Error fetching student records!");
            setStudents([]);
            setNoRecords(true);
        } finally {
            setLoading(false);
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

    const clearFilters = () => {
        setSelectedYears([]);
        setSelectedSections([]);
        setSearch("");
        setStudents([]);
        setNoRecords(false);
    };

    // Filter students based on selections
    const filteredStudents = students.filter((student) => {
        if (!student) return false;

        const yearMatch = selectedYears.length === 0 ||
            selectedYears.includes(student.year?.toString());

        const sectionMatch = selectedSections.length === 0 ||
            selectedSections.includes(student.section || student.sec);

        const searchMatch = search === "" ||
            (student.name && student.name.toLowerCase().includes(search.toLowerCase())) ||
            (student.hallticketNumber && student.hallticketNumber.toLowerCase().includes(search.toLowerCase()));

        return yearMatch && sectionMatch && searchMatch;
    });

    const handleExport = async () => {
        if (filteredStudents.length === 0) {
            toast.warning("No data to export with current filters!");
            return;
        }

        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet("Students");

        // Define headers
        const headers = [
            "Serial No", "Hallticket Number", "Name", "Year", "Section",
            "Sem 1", "Sem 2", "Sem 3", "Sem 4", "Sem 5", "Sem 6", "Sem 7", "Sem 8"
        ];

        // Add headers to worksheet with bold styling
        worksheet.addRow(headers).eachCell(cell => {
            cell.font = { bold: true };
            cell.alignment = { horizontal: "center" };
        });

        // Add student data
        filteredStudents.forEach((student, index) => {
            const row = worksheet.addRow([
                index + 1,
                student.hallticketNumber || "N/A",
                student.name || "N/A",
                student.year || "N/A",
                student.section || student.sec || "N/A",
                student.points?.[0] || 0,
                student.points?.[1] || 0,
                student.points?.[2] || 0,
                student.points?.[3] || 0,
                student.points?.[4] || 0,
                student.points?.[5] || 0,
                student.points?.[6] || 0,
                student.points?.[7] || 0
            ]);

            // Apply conditional formatting for semesters (Sem 1 - Sem 8)
            for (let i = 6; i <= 13; i++) {
                if (row.getCell(i).value >= 20) {
                    row.getCell(i).font = { color: { argb: "008000" }, bold: true }; // Green color for points >= 20
                } else {
                    row.getCell(i).font = { color: { argb: "007BFF" } }; // Blue color for points < 20
                }
            }
        });

        // Generate the file and trigger the download
        const buffer = await workbook.xlsx.writeBuffer();
        const fileName = `students_${selectedYears.join('_')}${selectedSections.length > 0 ? '_' + selectedSections.join('_') : ''}.xlsx`;
        saveAs(new Blob([buffer], { type: "application/octet-stream" }), fileName);

        toast.success("Download successful!");
    };

    // Handle Excel export with current filters
    /*
    const handleExport = () => {
        if (filteredStudents.length === 0) {
            toast.warning("No data to export with current filters!");
            return;
        }

        const filteredData = filteredStudents.map((student, index) => ({
            "Serial No": index + 1,
            "Hallticket Number": student.hallticketNumber || 'N/A',
            "Name": student.name || 'N/A',
            "Year": student.year || 'N/A',
            "Section": student.section || student.sec || 'N/A',
            "Sem 1": student.points?.[0] || 0,
            "Sem 2": student.points?.[1] || 0,
            "Sem 3": student.points?.[2] || 0,
            "Sem 4": student.points?.[3] || 0,
            "Sem 5": student.points?.[4] || 0,
            "Sem 6": student.points?.[5] || 0,
            "Sem 7": student.points?.[6] || 0,
            "Sem 8": student.points?.[7] || 0,
        }));

        const ws = XLSX.utils.json_to_sheet(filteredData);

        // Apply conditional formatting to the worksheet
        Object.keys(ws).forEach((cell) => {
            if (!cell.startsWith("A") && ws[cell].t === "n") { // Ignore non-numeric columns (like Name, Hallticket, etc.)
                if (ws[cell].v >= 20) {
                    ws[cell].s = { font: { color: { rgb: "008000" } } }; // Green for points >= 20
                }
            }
        });

        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Students");

        XLSX.writeFile(wb, `students_${selectedYears.join('_')}${selectedSections.length > 0 ? '_' + selectedSections.join('_') : ''}.xlsx`);
        toast.success("Download successful!");
    };
    */


    useEffect(() => {
        const delaySearch = setTimeout(() => {
            if (selectedYears.length > 0) {
                fetchStudents();
            } else {
                setStudents([]);
                setNoRecords(false);
            }
        }, 500);

        return () => clearTimeout(delaySearch);
    }, [selectedYears, selectedSections, search]);

    return (
        <div style={{ display: 'flex' }}>
            {/* Left Panel: Filters */}
            <div style={{ width: '20%', padding: '20px', backgroundColor: '#D0E3FE', marginRight: "10px", maxHeight: "800px" }}>
                <h2>Filters</h2>
                <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginTop: "20px" }}>
                    <h5>Year</h5>
                    {["2", "3", "4"].map(year => (
                        <label key={year} style={{
                            display: "flex", alignItems: "center", gap: "5px", padding: "5px",
                            borderRadius: "5px", width: "100px",
                            backgroundColor: selectedYears.includes(year) ? "dodgerblue" : "transparent",
                            color: selectedYears.includes(year) ? "white" : "black",
                            cursor: "pointer", transition: "0.3s",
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
                        <label key={sec} style={{
                            display: "flex", alignItems: "center", gap: "5px", padding: "5px",
                            borderRadius: "5px", width: "100px",
                            backgroundColor: selectedSections.includes(sec) ? "dodgerblue" : "transparent",
                            color: selectedSections.includes(sec) ? "white" : "black",
                            cursor: "pointer", transition: "0.3s",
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
                    <button
                        onClick={clearFilters}
                        style={{
                            backgroundColor: "#dc3545",
                            color: "white",
                            padding: "8px 12px",
                            border: "none",
                            borderRadius: "5px",
                            cursor: "pointer",
                            marginTop: "10px"
                        }}
                    >
                        Clear Filters
                    </button>
                </div>
            </div>

            {/* Right Panel: Student Records */}
            <div style={{ width: '95%', padding: '20px' }}>
                <h2 style={{ marginBottom: '20px' }}>Student Records</h2>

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
                        disabled={!selectedYears.length}
                        style={{
                            padding: '10px 15px',
                            backgroundColor: selectedYears.length ? "#007BFF" : "#cccccc",
                            border: "none",
                            borderRadius: "5px",
                            color: "white",
                            cursor: selectedYears.length ? "pointer" : "not-allowed",
                        }}
                    >
                        Export to Excel
                    </button>
                    {loading && <div className="spinner"></div>}
                </div>

                {/* Show message if no filters are applied */}
                {!selectedYears.length && !loading && (
                    <div style={{
                        textAlign: "center",
                        fontSize: "16px",
                        color: "#666",
                        marginTop: "20px",
                        padding: "20px",
                        border: "1px dashed #ccc",
                        borderRadius: "5px"
                    }}>
                        Please select at least Year to view student details (Sections are optional)
                    </div>
                )}

                {/* Show message if no records found */}
                {noRecords && selectedYears.length > 0 && !loading && (
                    <div style={{
                        textAlign: "center",
                        fontSize: "16px",
                        color: "#666",
                        marginTop: "20px",
                        padding: "20px",
                        border: "1px dashed #ccc",
                        borderRadius: "5px"
                    }}>
                        No student records found for the selected filters
                    </div>
                )}

                {/* Display records when year is selected */}
                {selectedYears.length > 0 && (
                    <div style={{ overflowX: 'auto' }}>
                        {filteredStudents.length > 0 ? (
                            <table style={{
                                width: '100%',
                                borderCollapse: 'collapse',
                                borderRadius: '8px',
                                overflow: 'hidden',
                                boxShadow: '0px 4px 6px rgba(0, 0, 0, 0.1)',
                                marginTop: '20px'
                            }}>
                                <thead style={{ backgroundColor: '#72ABFE', color: 'black', textAlign: 'left' }}>
                                    <tr>
                                        <th style={{ padding: '12px' }}>Serial No</th>
                                        <th style={{ padding: '12px' }}>Name</th>
                                        <th style={{ padding: '12px' }}>Hallticket No</th>
                                        <th style={{ padding: '12px' }}>Year</th>
                                        <th style={{ padding: '12px' }}>Section</th>
                                        <th style={{ padding: '12px' }}>Semester</th>
                                        {Array.from({ length: 8 }).map((_, i) => (
                                            <th key={i} style={{ padding: '12px' }}>Sem {i + 1}</th>
                                        ))}
                                        <th style={{ padding: '12px' }}>Total Points</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredStudents.map((student, index) => (
                                        <tr key={student._id || student.hallticketNumber || index}
                                            style={{
                                                backgroundColor: index % 2 === 0 ? '#f8f9fa' : 'white',
                                                transition: '0.3s',
                                            }}>
                                            <td style={{ padding: '10px', textAlign: 'center' }}>{index + 1}</td>
                                            <td style={{ padding: '10px' }}>{student.name || 'N/A'}</td>
                                            <td style={{ padding: '10px' }}>{student.hallticketNumber || 'N/A'}</td>
                                            <td style={{ padding: '10px', textAlign: 'center' }}>{student.year || 'N/A'}</td>
                                            <td style={{ padding: '10px', textAlign: 'center' }}>{student.section || student.sec || 'N/A'}</td>
                                            <td style={{ padding: '10px', textAlign: 'center' }}>{student.semester || student.sem || 'N/A'}</td>
                                            {Array.from({ length: 8 }).map((_, i) => (
                                                <td
                                                    key={i}
                                                    style={{
                                                        padding: '10px',
                                                        textAlign: 'center',
                                                        fontWeight: 'bold',
                                                        color: student.points?.[i] >= 20 ? 'green' : '#007BFF',
                                                    }}
                                                >
                                                    {student.points?.[i] || 0}
                                                </td>
                                            ))}
                                            <td style={{ padding: '10px', textAlign: 'center' }}>{student.totalPoints || 0}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        ) : (
                            !loading && selectedYears.length > 0 && !noRecords && (
                                <div style={{
                                    textAlign: "center",
                                    fontSize: "16px",
                                    color: "#666",
                                    marginTop: "20px",
                                    padding: "20px",
                                    border: "1px dashed #ccc",
                                    borderRadius: "5px"
                                }}>
                                    No students match the current search/filters
                                </div>
                            )
                        )}
                    </div>
                )}
            </div>

            <ToastContainer />
        </div>
    );
};

export default AdminDashboard;