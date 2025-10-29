import React from 'react';

// סגנונות כפיפות לדרישת הדוגמה האמצעית (צבעים כהים)
const styles = {
  container: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '100vh',
    backgroundColor: '#f0f2f5', // רקע כללי בהיר (של הדף כולו)
    padding: '20px'
  },
  card: {
    width: '360px',
    padding: '40px 24px',
    borderRadius: '16px',
    backgroundColor: '#1c1c1c', // רקע כהה לדוגמה האמצעית
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.4)',
    color: '#f0f0f0', // טקסט בהיר
    textAlign: 'center'
  },
  title: {
    fontSize: '28px',
    fontWeight: 'bold',
    marginBottom: '40px',
    color: '#f0f0f0'
  },
  input: {
    width: '100%',
    padding: '12px',
    marginBottom: '16px',
    borderRadius: '8px',
    border: 'none',
    backgroundColor: '#333333', // רקע כהה לשדה הקלט
    color: '#f0f0f0', // טקסט בהיר בשדה
    fontSize: '16px'
  },
  button: {
    width: '100%',
    padding: '12px',
    borderRadius: '8px',
    border: 'none',
    backgroundColor: '#6b45e7', // כפתור סגול כדוגמה
    color: 'white',
    fontSize: '18px',
    fontWeight: 'bold',
    cursor: 'pointer',
    marginTop: '8px'
  },
  forgotPassword: {
    display: 'block',
    textAlign: 'right',
    fontSize: '14px',
    color: '#aaaaaa',
    marginBottom: '20px',
    textDecoration: 'none'
  },
  signupText: {
    marginTop: '24px',
    fontSize: '14px'
  },
  signupLink: {
    color: '#6b45e7', // קישור סגול
    textDecoration: 'none',
    fontWeight: 'bold',
    marginLeft: '5px'
  }
};


const LoginPage = () => {
  // כאן יגיע ה-state והלוגיקה לאימות, כרגע זה רק נראות

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h1 style={styles.title}>TaskFlow</h1>

        <input 
          style={styles.input} 
          type="email" 
          placeholder="Email" 
        />

        <input 
          style={styles.input} 
          type="password" 
          placeholder="Password" 
        />

        <a href="#" style={styles.forgotPassword}>Forgot password?</a>

        <button style={styles.button}>
          Log In
        </button>

        <p style={styles.signupText}>
          Don't have an account? 
          <a href="#" style={styles.signupLink}>Sign up</a>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;