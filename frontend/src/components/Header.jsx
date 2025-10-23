import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import '../styles/header.css';

const Header = () => {
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [isFoodPartner, setIsFoodPartner] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        // Check login status
        axios.get("http://localhost:3000/api/auth/check", { withCredentials: true })
            .then((response) => {
                setIsLoggedIn(true);
                setIsFoodPartner(response.data.userType === 'foodPartner');
            })
            .catch(() => {
                setIsLoggedIn(false);
                setIsFoodPartner(false);
            });
    }, []);

    const handleLogout = async () => {
        try {
            await axios.get("http://localhost:3000/api/auth/user/logout", { withCredentials: true });
            setIsLoggedIn(false);
            setIsFoodPartner(false);
            navigate('/');
        } catch (error) {
            console.error('Logout failed:', error);
        }
    };

    return (
        <header className="header">
            <Link to="/" className="header__logo">
                FoodView
            </Link>
            <nav className="header__nav">
                {!isLoggedIn ? (
                    <>
                        <Link to="/register" className="header__link">Register</Link>
                        <Link to="/user/login" className="header__button">Login</Link>
                    </>
                ) : isFoodPartner ? (
                    <>
                        <Link to="/create-food" className="header__link">Create Food</Link>
                        <Link to="/saved" className="header__link">Saved</Link>
                        <button onClick={handleLogout} className="header__button">Logout</button>
                    </>
                ) : (
                    <>
                        <Link to="/saved" className="header__link">Saved</Link>
                        <button onClick={handleLogout} className="header__button">Logout</button>
                    </>
                )}
            </nav>
        </header>
    );
};

export default Header;