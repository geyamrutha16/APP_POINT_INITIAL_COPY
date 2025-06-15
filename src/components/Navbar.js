import React, { useState, useEffect } from 'react';
import { FaUserAlt, FaHome, FaBell } from 'react-icons/fa';
import { Navbar as Nav, Container, Dropdown } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';

const Navbar = () => {
    const navigate = useNavigate();
    // State to track login status and username
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [username, setUsername] = useState('');

    // Check if user is logged in (for example, by checking localStorage)
    useEffect(() => {
        const userData = localStorage.getItem('user');  // Assume user data is saved in localStorage after login
        if (userData) {
            setIsLoggedIn(true);
            setUsername(JSON.parse(userData).username);  // Assuming user data has username
        }
    }, []);

    // Handle logout
    const handleLogout = () => {
        localStorage.removeItem('user');  // Remove user data from localStorage
        setIsLoggedIn(false);
        setUsername('');
    };

    return (
        <Container fluid>
            {/* Left Elements */}
            <div className="p-3 text-center bg-white border-bottom">
                <div className="row">
                    <div className="col-md-5 d-flex justify-content-center justify-content-md-start align-items-center">

                        <Nav.Link className="text-reset me-3" href="#">
                            <FaHome />
                        </Nav.Link>
                    </div>

                    {/* Center Logo */}
                    <div className="col-md-2 d-none d-lg-block">
                        <a href="#!" className="ms-md-2">
                            <img src="https://mdbootstrap.com/img/logo/mdb-transaprent-noshadows.png" height="35" alt="Logo" />
                        </a>
                    </div>

                    {/* Right Elements */}
                    <div className="col-lg-5 d-flex justify-content-center justify-content-md-end align-items-center">
                        <Dropdown className="me-3">
                            <Dropdown.Toggle variant="link" id="navbarDropdownMenuLink" className="text-reset">
                                <FaBell />
                            </Dropdown.Toggle>
                            <Dropdown.Menu aria-labelledby="navbarDropdownMenuLink">
                                <Dropdown.Item href="#">Some news</Dropdown.Item>
                                <Dropdown.Item href="#">Another news</Dropdown.Item>
                                <Dropdown.Item href="#">Something else here</Dropdown.Item>
                            </Dropdown.Menu>
                        </Dropdown>

                        {/* Profile Dropdown */}
                        {isLoggedIn ? (
                            <Dropdown className="d-flex align-items-center">
                                <Dropdown.Toggle variant="link" id="navbarDropdownMenuLink" className="text-reset">
                                    <span>{username}</span> {/* Display username if logged in */}
                                </Dropdown.Toggle>
                                <Dropdown.Menu aria-labelledby="navbarDropdownMenuLink">
                                    <Dropdown.Item href="#">My Profile</Dropdown.Item>
                                    <Dropdown.Item href="#">Settings</Dropdown.Item>
                                    <Dropdown.Item href="#" onClick={handleLogout}>Logout</Dropdown.Item>
                                </Dropdown.Menu>
                            </Dropdown>
                        ) : (
                            <button className="btn btn-link" onClick={() => navigate('/login')}>
                                <FaUserAlt /> Login {/* Display Login button if not logged in */}
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </Container>
    );
};

export default Navbar;
