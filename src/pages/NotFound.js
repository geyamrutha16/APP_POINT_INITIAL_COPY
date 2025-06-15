import { useNavigate } from 'react-router-dom';
import { useEffect } from 'react';

const NotFound = () => {
    const navigate = useNavigate();

    // Optional: Redirect to home after 5 seconds
    useEffect(() => {
        const timer = setTimeout(() => {
            navigate('/');
        }, 5000);
        return () => clearTimeout(timer);
    }, [navigate]);

    return (
        <div style={styles.container}>
            <h1 style={styles.heading}>404 - Page Not Found</h1>
            <p style={styles.text}>The page you're looking for doesn't exist.</p>
            <p style={styles.text}>You'll be redirected to the homepage in 5 seconds...</p>
            <button
                style={styles.button}
                onClick={() => navigate('/')}
            >
                Go to Home
            </button>
        </div>
    );
};

const styles = {
    container: {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        textAlign: 'center',
        padding: '20px',
        backgroundColor: '#f8f9fa',
    },
    heading: {
        fontSize: '3rem',
        color: '#dc3545',
        marginBottom: '20px',
    },
    text: {
        fontSize: '1.2rem',
        marginBottom: '15px',
        color: '#6c757d',
    },
    button: {
        padding: '10px 20px',
        backgroundColor: '#007bff',
        color: 'white',
        border: 'none',
        borderRadius: '5px',
        cursor: 'pointer',
        fontSize: '1rem',
        marginTop: '20px',
    }
};

export default NotFound;