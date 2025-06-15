import React from 'react';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const TestToast = () => {
    return (
        <div>
            <button onClick={() => toast('Test Toast!')}>Show Toast</button>
            <ToastContainer />
        </div>
    );
};

export default TestToast;
