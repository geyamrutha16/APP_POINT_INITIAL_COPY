import React, { createContext, useState, useEffect } from "react";
import axios from "axios";

export const StudentContext = createContext();

export const StudentProvider = ({ children }) => {
    const [students, setStudents] = useState([]);

    const fetchStudents = async () => {
        try {
            const response = await axios.get("http://localhost:5000/api/students/getStudents");
            setStudents(response.data.students);
        } catch (error) {
            console.error("Error fetching students:", error);
        }
    };

    useEffect(() => {
        fetchStudents();
    }, []);

    return (
        <StudentContext.Provider value={{ students, fetchStudents }}>
            {children}
        </StudentContext.Provider>
    );
};
