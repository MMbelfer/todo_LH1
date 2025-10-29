import React from 'react'
import ReactDOM from 'react-dom/client'
import './index.css'
// ייבא את דף המשימות החדש, שאותו אנחנו רוצים להציג כרגע
import TaskListPage from './TaskListPage.jsx' 

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {/* הצג את דף המשימות הראשי */}
    <TaskListPage /> 
  </React.StrictMode>,
)










// import { StrictMode } from 'react'
// import { createRoot } from 'react-dom/client'
// import './index.css'
// import App from './App.jsx'

// createRoot(document.getElementById('root')).render(
//   <StrictMode>
//     <App />
//   </StrictMode>,
// )





// import React from 'react'
// import ReactDOM from 'react-dom/client'
// // ייבא את רכיב דף הכניסה שיצרנו
// import LoginPage from './LoginPage.jsx' 
// import './index.css'

// ReactDOM.createRoot(document.getElementById('root')).render(
//   <React.StrictMode>
//     {/* השתמש ברכיב החדש */}
//     <LoginPage /> 
//   </React.StrictMode>,
// )







// import React from 'react'
// import ReactDOM from 'react-dom/client'
// // ייבא את דף המשימות החדש
// import TaskListPage from './TaskListPage.jsx' 
// import './index.css'

// ReactDOM.createRoot(document.getElementById('root')).render(
//   <React.StrictMode>
//     {/* הצג את דף המשימות הראשי */}
//     <TaskListPage /> 
//   </React.StrictMode>,
// )