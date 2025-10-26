# backend/routers/tasks.py

from typing import List # יש לייבא את List
from fastapi import APIRouter, HTTPException, Depends
from helpers.auth import get_current_user_id # פונקציית האימות של JWT
from datetime import datetime

from schemas.task import Task, TaskCreate, TaskUpdate

# הגדרת הראוטר
router = APIRouter(
    prefix="/tasks",
    tags=["Tasks (משימות)"],
)


# מדמה בסיס נתונים (ORM)
tasks_db = {
    # 💡 שנה את user_id=101 ל-user_id=1 עבור שתי המשימות הקיימות:
    1: Task(id=1, user_id=1, title="לסיים מפרט API", description="לפי עקרונות REST", is_completed=False, created_at=datetime.now(), updated_at=datetime.now()),
    2: Task(id=2, user_id=1, title="קניות", is_completed=True, created_at=datetime.now(), updated_at=datetime.now()),
}
next_id = 3
# -----------------------------------------------------------
# 1. GET - קבלת רשימת משימות
# -----------------------------------------------------------
@router.get("/", response_model=List[Task])
async def list_tasks(user_id: int = Depends(get_current_user_id)):
    """אחזור כל המשימות השייכות למשתמש המאומת (JWT)."""
    user_tasks = [task for task in tasks_db.values() if task.user_id == user_id]
    return user_tasks

# -----------------------------------------------------------
# 2. POST - יצירת משימה חדשה
# -----------------------------------------------------------
@router.post("/", response_model=Task, status_code=201)
async def create_task(task_in: TaskCreate, user_id: int = Depends(get_current_user_id)):
    """יצירת משימה חדשה למשתמש המאומת (JWT)."""
    global next_id
    
    new_task = Task(
        id=next_id,
        user_id=user_id, # משתמש ב-ID שהתקבל מהטוקן
        title=task_in.title,
        description=task_in.description,
        is_completed=False,
        created_at=datetime.now(),
        updated_at=datetime.now()
    )
    tasks_db[next_id] = new_task
    next_id += 1
    
    return new_task
    
# -----------------------------------------------------------
# 3. PATCH - עדכון חלקי של משימה
# -----------------------------------------------------------
@router.patch("/{task_id}", response_model=Task)
async def update_task(task_id: int, task_in: TaskUpdate, user_id: int = Depends(get_current_user_id)):
    """עדכון משימה של המשתמש המאומת."""
    
    if task_id not in tasks_db:
        raise HTTPException(status_code=404, detail="Task not found")

    # בדיקת הרשאה (הפעם, עם ה-ID האמיתי מהטוקן)
    if tasks_db[task_id].user_id != user_id:
        raise HTTPException(status_code=403, detail="Not authorized to update this task")

    current_task = tasks_db[task_id]
    update_data = task_in.model_dump(exclude_unset=True)
    
    updated_task_data = current_task.model_copy(update=update_data)
    updated_task_data.updated_at = datetime.now()
    
    tasks_db[task_id] = updated_task_data
    return updated_task_data

# -----------------------------------------------------------
# 4. DELETE - מחיקת משימה
# -----------------------------------------------------------
@router.delete("/{task_id}", status_code=204)
async def delete_task(task_id: int, user_id: int = Depends(get_current_user_id)):
    """מחיקת משימה של המשתמש המאומת."""
    
    if task_id not in tasks_db:
        raise HTTPException(status_code=404, detail="Task not found")

    # בדיקת הרשאה (הפעם, עם ה-ID האמיתי מהטוקן)
    if tasks_db[task_id].user_id != user_id:
        raise HTTPException(status_code=403, detail="Not authorized to delete this task")
        
    del tasks_db[task_id]
    return {} # אין תוכן להחזיר ב-204