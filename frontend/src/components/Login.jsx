// frontend/src/components/Login.jsx

import React, { useState } from 'react';
import axios from 'axios';
import { AuthStyles } from '../styles/AuthStyles'; // 💡 ייבוא סגנונות

const API_URL = 'http://127.0.0.1:8000/v1/auth/login'; 

const LoginPage = ({ onAuthSuccess, onSwitchMode }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState(''); 

    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');

        // 💡 הכנה לפורמט Form Data (כפי שמצפה Login)
        const formData = new URLSearchParams();
        formData.append('username', email); // FastAPI קורא ל-email כ-"username"
        formData.append('password', password);

        try {
            const response = await axios.post(API_URL, formData.toString(), {
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                }
            });

            const accessToken = response.data.access_token;
            localStorage.setItem('accessToken', accessToken);
            
            // הפעלת פונקציית ניתוב לאחר הצלחה
            onAuthSuccess(accessToken); 

        } catch (err) {
            const detail = err.response?.data?.detail || "שם משתמש או סיסמה שגויים.";
            setError(detail);
            console.error("Login Error:", err);
        }
    };

    return (
        <div style={AuthStyles.container}>
            <div style={AuthStyles.formBox}>
                <h2 style={AuthStyles.header}>TaskFlow</h2>

                <form onSubmit={handleLogin}>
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

                    <a href="#" style={AuthStyles.link}>Forgot password?</a>
                    
                    {error && <div style={AuthStyles.error}>{error}</div>}

                    <button type="submit" style={AuthStyles.button}>
                        Log In
                    </button>
                </form>

                <div style={AuthStyles.signupText}>
                    Don't have an account? 
                    <a href="#" style={AuthStyles.signupLink} onClick={() => onSwitchMode('signup')}>
                        Sign up
                    </a>
                </div>
            </div>
        </div>
    );
};

export default LoginPage;