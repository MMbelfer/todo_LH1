// frontend/src/styles/AuthStyles.js

// סגנונות משותפים ל-Login ול-Signup
export const AuthStyles = {
    container: {
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      minHeight: '100vh',
      backgroundColor: '#121212', // רקע כהה
    },
    formBox: {
      width: '350px',
      padding: '40px 30px',
      backgroundColor: '#1E1E1E', // קופסה כהה
      borderRadius: '10px',
      boxShadow: '0 4px 20px rgba(0, 0, 0, 0.5)',
      textAlign: 'center',
    },
    header: {
      color: '#E0E0E0',
      fontSize: '28px',
      marginBottom: '30px',
    },
    input: {
      width: '100%',
      padding: '12px 15px',
      margin: '10px 0',
      backgroundColor: '#333333',
      border: 'none',
      borderRadius: '5px',
      color: '#FFFFFF',
      fontSize: '16px',
      boxSizing: 'border-box',
    },
    button: {
      width: '100%',
      padding: '12px',
      backgroundColor: '#6A5ACD', // כפתור סגול
      color: 'white',
      border: 'none',
      borderRadius: '5px',
      fontSize: '18px',
      fontWeight: 'bold',
      cursor: 'pointer',
      marginTop: '20px',
      marginBottom: '15px',
      transition: 'background-color 0.2s',
    },
    link: {
      color: '#BBBBBB',
      fontSize: '14px',
      marginBottom: '10px',
      display: 'block',
      textDecoration: 'none',
    },
    signupText: {
      color: '#BBBBBB',
      fontSize: '14px',
      marginTop: '25px',
    },
    signupLink: {
      color: '#6A5ACD',
      textDecoration: 'none',
      marginLeft: '5px',
    },
    error: {
        color: '#FF6347', 
        marginTop: '10px',
        fontSize: '14px'
    },
    success: {
        color: '#3CB371',
        marginTop: '10px',
        fontSize: '14px'
    }
};