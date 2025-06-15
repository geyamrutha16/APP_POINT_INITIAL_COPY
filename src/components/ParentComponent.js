import React, { useState, useEffect } from "react";
import Forms from "./Forms";
import PastForms from "./PastForms";

const ParentComponent = () => {
    const [pastForms, setPastForms] = useState([]);

    // Fetch past forms function (moved to parent)
    const fetchPastForms = async () => {
        try {
            const response = await fetch("/api/operator/past-forms");
            const data = await response.json();
            setPastForms(data);
        } catch (error) {
            console.error("Error fetching past forms:", error);
        }
    };

    useEffect(() => {
        fetchPastForms();
    }, []);

    return (
        <div>
            <Forms fetchPastForms={fetchPastForms} />
            <PastForms pastForms={pastForms} fetchPastForms={fetchPastForms} />
        </div>
    );
};

export default ParentComponent;
