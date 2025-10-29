import React, { useState } from 'react';

// סגנונות מותאמים אישית ל-Modal (Dark Theme)
const styles = {
  overlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.7)', // רקע שקוף כהה
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  modal: {
    width: '360px',
    padding: '30px 25px',
    borderRadius: '16px',
    backgroundColor: '#1c1c1c', // רקע כהה
    boxShadow: '0 8px 25px rgba(0, 0, 0, 0.5)',
    color: '#f0f0f0',
    textAlign: 'center',
  },
  title: {
    fontSize: '24px',
    fontWeight: 'bold',
    marginBottom: '25px',
    color: '#f0f0f0'
  },
  input: {
    width: '100%',
    padding: '12px',
    marginBottom: '15px',
    borderRadius: '8px',
    border: 'none',
    backgroundColor: '#333333', // רקע כהה לשדה הקלט
    color: '#f0f0f0',
    fontSize: '16px',
    resize: 'none', // ל-textarea
  },
  buttonContainer: {
    display: 'flex',
    justifyContent: 'space-between',
    marginTop: '20px',
  },
  saveButton: {
    width: '48%',
    padding: '12px',
    borderRadius: '8px',
    border: 'none',
    backgroundColor: '#6b45e7', // כפתור סגול
    color: 'white',
    fontSize: '16px',
    fontWeight: 'bold',
    cursor: 'pointer',
  },
  cancelButton: {
    width: '48%',
    padding: '12px',
    borderRadius: '8px',
    border: '1px solid #6b45e7',
    backgroundColor: 'transparent',
    color: '#6b45e7',
    fontSize: '16px',
    fontWeight: 'bold',
    cursor: 'pointer',
  }
};

// הרכיב TaskFormModal מקבל פונקציה לסגירה (onClose) ונתוני משימה אם זה מצב עריכה
const TaskFormModal = ({ onClose, initialTask = {} }) => {
  const isEditing = !!initialTask.id;
  const [title, setTitle] = useState(initialTask.title || '');
  const [description, setDescription] = useState(initialTask.description || '');

  const handleSubmit = (e) => {
    e.preventDefault();
    // לוגיקה עתידית: שליחת הנתונים ל-FastAPI API (POST /tasks או PUT /tasks/{task_id}) [cite: 32]
    console.log('Task submitted:', { title, description, isEditing, taskId: initialTask.id });
    onClose();
  };

  return (
    <div style={styles.overlay} onClick={onClose}>
      <div style={styles.modal} onClick={e => e.stopPropagation()}>
        <h2 style={styles.title}>{isEditing ? 'Edit Task' : 'New Task'}</h2>

        <form onSubmit={handleSubmit}>
          <input 
            style={styles.input} 
            type="text" 
            placeholder="Task Title (e.g., Buy groceries)" 
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />

          <textarea 
            style={{ ...styles.input, minHeight: '100px' }} 
            placeholder="Description (Optional)" 
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />

          <div style={styles.buttonContainer}>
            <button 
              type="button" 
              style={styles.cancelButton} 
              onClick={onClose}
            >
              Cancel
            </button>
            <button 
              type="submit" 
              style={styles.saveButton}
            >
              {isEditing ? 'Save Changes' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TaskFormModal;