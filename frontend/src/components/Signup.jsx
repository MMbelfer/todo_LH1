// frontend/src/components/Signup.jsx

import React, { useState } from 'react';
import axios from 'axios';
import { AuthStyles } from '../styles/AuthStyles'; // 💡 ייבוא סגנונות

const API_URL = 'http://127.0.0.1:8000/v1/auth/signup'; 

const SignupPage = ({ onAuthSuccess, onSwitchMode }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [message, setMessage] = useState('');
    const [error, setError] = useState(''); 

    const handleSignup = async (e) => {
        e.preventDefault();
        setMessage('');
        setError('');

        try {
            // שליחת נתונים בפורמט JSON (כפי שמצפה Signup)
            const response = await axios.post(API_URL, {
                email: email,
                password: password
            });

            const accessToken = response.data.access_token;
            localStorage.setItem('accessToken', accessToken);
            
            setMessage("הרשמה והתחברות הצליחו!");

            // הפעלת פונקציית ניתוב לאחר הצלחה
            onAuthSuccess(accessToken); 

        } catch (err) {
            const detail = err.response?.data?.detail || "שגיאה בהרשמה.";
            setError(detail);
            console.error("Signup Error:", err);
        }
    };

    return (
        <div style={AuthStyles.container}>
            <div style={AuthStyles.formBox}>
                <h2 style={AuthStyles.header}>TaskFlow</h2>

                <form onSubmit={handleSignup}>
                    <input
                        style={AuthStyles.input}
                        type="email"
                        placeholder="Email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />
                    <input
                        style={AuthStyles.input}
                        type="password"
                        placeholder="Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />
                    
                    {message && <div style={AuthStyles.success}>{message}</div>}
                    {error && <div style={AuthStyles.error}>{error}</div>}

                    <button type="submit" style={AuthStyles.button}>
                        Sign Up
                    </button>
                </form>

                <div style={AuthStyles.signupText}>
                    Already have an account? 
                    <a href="#" style={AuthStyles.signupLink} onClick={() => onSwitchMode('login')}>
                        Log In
                    </a>
                </div>
            </div>
        </div>
    );
};

export default SignupPage;