// frontend/src/components/AuthContainer.jsx

import React, { useState } from 'react';
import LoginPage from './Login';
import SignupPage from './Signup';
import TaskDashboard from './TaskDashboard'; // 💡 ייבוא הרכיב החדש

const AuthContainer = () => {
    const [currentMode, setCurrentMode] = useState('login'); 
    const [isAuth, setIsAuth] = useState(!!localStorage.getItem('accessToken'));

    // פונקציה המופעלת לאחר Login/Signup מוצלח
    const handleAuthSuccess = () => {
        setIsAuth(true);
    };

    // פונקציה המופעלת כאשר המשתמש לוחץ Logout
    const handleLogout = () => {
        localStorage.removeItem('accessToken'); // מחיקת הטוקן
        setIsAuth(false);
        setCurrentMode('login');
    };

    if (isAuth) {
        // 💡 אם מחובר, הצג את TaskDashboard החדש
        return <TaskDashboard onLogout={handleLogout} />;
    }

    // אם לא מחובר, הצג את מסך Login או Signup
    return currentMode === 'login' ? (
        <LoginPage onAuthSuccess={handleAuthSuccess} onSwitchMode={setCurrentMode} />
    ) : (
        <SignupPage onAuthSuccess={handleAuthSuccess} onSwitchMode={setCurrentMode} />
    );
};

export default AuthContainer;