// frontend/src/App.jsx

import React from 'react';
import AuthContainer from './components/AuthContainer'; // 💡 מייבאים את מנהל המצבים
import './index.css'; 

function App() {
  return (
    // מציגים את מנהל ההתחברות/הרשמה
    <AuthContainer /> 
  );
}

export default App;