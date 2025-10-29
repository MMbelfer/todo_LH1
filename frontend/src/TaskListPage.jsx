import React, { useState } from 'react'; // <--- חייבים לייבא את useState
import TaskFormModal from './TaskFormModal'; // <--- חייבים לייבא את ה-Modal

// נתוני משימות לדוגמה (Task Item)
const mockTasks = [
  { id: 1, title: 'Buy groceries', completed: false },
  { id: 2, title: 'Walk the dog', completed: true },
  { id: 3, title: 'Read a book', completed: false },
  { id: 4, title: 'Plan dinner', completed: false },
];

// סגנונות מותאמים אישית (Dark Theme)
const styles = {
  // ... כל הסגנונות שלך נשארים כאן כפי שהיו
  pageContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    minHeight: '100vh',
    backgroundColor: '#1c1c1c', 
    color: '#f0f0f0', 
    padding: '0'
  },
  // ... וכו'
  taskItem: (isCompleted) => ({
    display: 'flex',
    alignItems: 'center',
    padding: '12px',
    // ... וכו'
  }),
  // ... וכו'
  newTaskButton: {
    width: '100%',
    padding: '15px',
    // ... וכו'
  },
  // ... וכו'
};

// רכיב פשוט לדוגמה של פריט ניווט (Navigation)
const NavItem = ({ icon, label, isActive }) => (
  <a href="#" style={isActive ? styles.navItemActive : styles.navItem}>
    <div>{icon}</div>
    {label}
  </a>
);


const TaskListPage = () => {
  // <--- החלק הקריטי: הגדרת מצב ה-Modal
  const [isModalOpen, setIsModalOpen] = useState(false); 

  // כאן יגיע ה-state של המשתמש והמשימות מה-FastAPI backend

  return (
    <div style={styles.pageContainer}>
      <div style={styles.contentCard}>

        <p style={{textAlign: 'right', marginBottom: '20px', color: '#6b45e7'}}>👤</p>
        <h1 style={styles.header}>Hi, Alice!</h1>
        <p style={styles.subtitle}>Here's what's next</p>

        <ul style={styles.taskList}>
          {mockTasks.map(task => (
            <li key={task.id} style={styles.taskItem(task.completed)}>
              <input 
                type="checkbox" 
                checked={task.completed} 
                style={styles.checkbox}
                // לוגיקה עתידית לעדכון is_completed (Task Item)
                onChange={() => console.log('Toggle task', task.id)} 
              />
              {task.title}
            </li>
          ))}
        </ul>

        <button style={styles.newTaskButton}
            onClick={() => setIsModalOpen(true)}> {/* <--- קורא לפתיחת Modal */}
          + New Task
        </button>
      </div>

      {/* סרגל ניווט תחתון (Navigation) */}
      <div style={styles.navigationBar}>
        <NavItem icon="🏠" label="Home" isActive={true} />
        <NavItem icon="📝" label="Tasks" isActive={false} />
        <NavItem icon="👤" label="Profile" isActive={false} />
      </div>

      {/* <--- רינדור קונדיציונלי של ה-Modal */}
      {isModalOpen && (
        <TaskFormModal 
          onClose={() => setIsModalOpen(false)} 
        />
      )}
    </div>
  );
};

export default TaskListPage;







// import React from 'react';

// // נתוני משימות לדוגמה (Task Item)
// const mockTasks = [
//   { id: 1, title: 'Buy groceries', completed: false },
//   { id: 2, title: 'Walk the dog', completed: true },
//   { id: 3, title: 'Read a book', completed: false },
//   { id: 4, title: 'Plan dinner', completed: false },
// ];

// // סגנונות מותאמים אישית (Dark Theme)
// const styles = {
//   pageContainer: {
//     display: 'flex',
//     flexDirection: 'column',
//     alignItems: 'center',
//     minHeight: '100vh',
//     backgroundColor: '#1c1c1c', // רקע כללי כהה
//     color: '#f0f0f0', // טקסט בהיר
//     padding: '0'
//   },
//   contentCard: {
//     width: '360px', // רוחב קבוע כמו בדוגמה
//     backgroundColor: '#1c1c1c', 
//     padding: '40px 24px',
//     flexGrow: 1, // מאפשר לגדול
//     display: 'flex',
//     flexDirection: 'column',
//   },
//   header: {
//     fontSize: '28px',
//     fontWeight: 'bold',
//     marginBottom: '8px',
//     color: '#f0f0f0'
//   },
//   subtitle: {
//     fontSize: '16px',
//     color: '#aaaaaa',
//     marginBottom: '40px'
//   },
//   taskList: {
//     listStyle: 'none',
//     padding: '0',
//     margin: '0',
//     width: '100%',
//     flexGrow: 1, // מאפשר לרשימת המשימות לתפוס מקום
//     marginBottom: '20px',
//   },
//   taskItem: (isCompleted) => ({
//     display: 'flex',
//     alignItems: 'center',
//     padding: '12px',
//     marginBottom: '10px',
//     borderRadius: '8px',
//     backgroundColor: isCompleted ? '#2a2a2a' : '#252525', // רקע כהה למשימה
//     color: isCompleted ? '#777777' : '#f0f0f0',
//     textDecoration: isCompleted ? 'line-through' : 'none',
//     boxShadow: '0 2px 4px rgba(0, 0, 0, 0.2)',
//   }),
//   checkbox: {
//     marginRight: '15px',
//     cursor: 'pointer',
//     width: '20px',
//     height: '20px',
//   },
//   newTaskButton: {
//     width: '100%',
//     padding: '15px',
//     borderRadius: '8px',
//     border: 'none',
//     backgroundColor: '#6b45e7', // כפתור סגול
//     color: 'white',
//     fontSize: '18px',
//     fontWeight: 'bold',
//     cursor: 'pointer',
//     boxShadow: '0 4px 6px rgba(107, 69, 231, 0.4)',
//     marginTop: '20px',
//   },
//   navigationBar: {
//     width: '100%',
//     maxWidth: '360px', // רוחב הניווט תואם לכרטיס
//     height: '60px',
//     backgroundColor: '#252525', // רקע ניווט כהה
//     display: 'flex',
//     justifyContent: 'space-around',
//     alignItems: 'center',
//     boxShadow: '0 -2px 10px rgba(0, 0, 0, 0.5)',
//     position: 'sticky', // הצמדה לתחתית
//     bottom: '0',
//   },
//   navItem: {
//     color: '#aaaaaa', // צבע רגיל
//     textDecoration: 'none',
//     textAlign: 'center',
//     fontSize: '12px',
//   },
//   navItemActive: {
//     color: '#6b45e7', // צבע פעיל
//     fontWeight: 'bold',
//     textDecoration: 'none',
//     textAlign: 'center',
//     fontSize: '12px',
//   }
// };

// // רכיב פשוט לדוגמה של פריט ניווט (Navigation)
// const NavItem = ({ icon, label, isActive }) => (
//   <a href="#" style={isActive ? styles.navItemActive : styles.navItem}>
//     {/* במציאות נשתמש ברכיב אייקון, כרגע טקסט */}
//     <div>{icon}</div>
//     {label}
//   </a>
// );

// const TaskListPage = () => {
//   // כאן יגיע ה-state של המשתמש והמשימות מה-FastAPI backend

//   return (
//     <div style={styles.pageContainer}>
//       <div style={styles.contentCard}>

//         <p style={{textAlign: 'right', marginBottom: '20px', color: '#6b45e7'}}>👤</p> {/* אייקון משתמש/פרופיל */}
//         <h1 style={styles.header}>Hi, Alice!</h1>
//         <p style={styles.subtitle}>Here's what's next</p>

//         <ul style={styles.taskList}>
//           {mockTasks.map(task => (
//             <li key={task.id} style={styles.taskItem(task.completed)}>
//               <input 
//                 type="checkbox" 
//                 checked={task.completed} 
//                 style={styles.checkbox}
//                 // לוגיקה עתידית לעדכון is_completed (Task Item)
//                 onChange={() => console.log('Toggle task', task.id)} 
//               />
//               {task.title}
//             </li>
//           ))}
//         </ul>

//         <button style={styles.newTaskButton}
//             // לוגיקה עתידית ליצירת משימה (Task Form)
//             onClick={() => console.log('Open Task Form')}> 
//           + New Task
//         </button>
//       </div>

//       {/* סרגל ניווט תחתון (Navigation) */}
//       <div style={styles.navigationBar}>
//         <NavItem icon="🏠" label="Home" isActive={true} />
//         <NavItem icon="📝" label="Tasks" isActive={false} />
//         <NavItem icon="👤" label="Profile" isActive={false} />
//       </div>
//     </div>
//   );
// };

// export default TaskListPage;