# backend/routers/tasks.py

from typing import List
from fastapi import APIRouter, HTTPException, Depends, status
from sqlalchemy.orm import Session # 💡 ייבוא ה-Session
from datetime import datetime

# ייבוא יחסי מתוקן
from ..helpers.auth import get_current_user_id 
from ..schemas.task import Task as TaskSchema, TaskCreate, TaskUpdate 
from ..database import get_db
from ..models import Task # 💡 ייבוא מודל ה-DB

# 🗑️ מוחקים את ה-Mock DB
# tasks_db = {...}
# next_id = 3

router = APIRouter(
    prefix="/tasks",
    tags=["Tasks (משימות)"],
)

# -----------------------------------------------------------
# 1. GET - קבלת רשימת משימות
# -----------------------------------------------------------
@router.get("/", response_model=List[TaskSchema])
async def list_tasks(
    user_id: int = Depends(get_current_user_id),
    db: Session = Depends(get_db) # 💡 הזרקת תלות
):
    """אחזור כל המשימות השייכות למשתמש המאומת (JWT)."""
    
    # 🔎 SELECT * FROM tasks WHERE user_id = :user_id
    user_tasks = db.query(Task).filter(Task.user_id == user_id).all()
    
    # SQLAlchemy יודע להמיר את מודלי ה-DB (Task) לסכמות Pydantic (TaskSchema) באופן אוטומטי
    return user_tasks

# -----------------------------------------------------------
# 2. POST - יצירת משימה חדשה
# -----------------------------------------------------------
@router.post("/", response_model=TaskSchema, status_code=status.HTTP_201_CREATED)
async def create_task(
    task_in: TaskCreate, 
    user_id: int = Depends(get_current_user_id),
    db: Session = Depends(get_db) # 💡 הזרקת תלות
):
    """יצירת משימה חדשה וקישורה למשתמש המאומת."""
    
    # 1. יצירת אובייקט Task DB
    new_task = Task(
        user_id=user_id,
        title=task_in.title,
        description=task_in.description,
        is_completed=False # ברירת המחדל תמיד תהיה False בעת יצירה
    )
    
    # 2. שמירה בבסיס הנתונים (INSERT)
    db.add(new_task)
    db.commit()
    db.refresh(new_task) # מרענן כדי לקבל את ה-ID שנוצר אוטומטית
    
    return new_task

# -----------------------------------------------------------
# 3. PATCH - עדכון משימה קיימת
# -----------------------------------------------------------
@router.patch("/{task_id}", response_model=TaskSchema)
async def update_task(
    task_id: int, 
    task_in: TaskUpdate, 
    user_id: int = Depends(get_current_user_id),
    db: Session = Depends(get_db) # 💡 הזרקת תלות
):
    """עדכון משימה של המשתמש המאומת, תוך בדיקת הרשאה."""
    
    # 1. מציאת המשימה ובדיקת הרשאה (SELECT)
    # 🔎 SELECT * FROM tasks WHERE id = :task_id AND user_id = :user_id
    task_to_update = db.query(Task).filter(
        Task.id == task_id,
        Task.user_id == user_id # בדיקת הרשאה
    ).first()

    if not task_to_update:
        # אם לא נמצאה משימה עם ה-ID הזה ששייכת למשתמש הזה, מחזירים 404
        raise HTTPException(status_code=404, detail="Task not found or unauthorized")

    # 2. עדכון הנתונים
    update_data = task_in.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(task_to_update, key, value)
        
    # 3. שמירה ועדכון תאריך
    task_to_update.updated_at = datetime.now()
    db.commit()
    db.refresh(task_to_update)
    
    return task_to_update

# -----------------------------------------------------------
# 4. DELETE - מחיקת משימה
# -----------------------------------------------------------
@router.delete("/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_task(
    task_id: int, 
    user_id: int = Depends(get_current_user_id),
    db: Session = Depends(get_db) # 💡 הזרקת תלות
):
    """מחיקת משימה של המשתמש המאומת, תוך בדיקת הרשאה."""
    
    # 1. מציאת המשימה ובדיקת הרשאה (SELECT)
    task_to_delete = db.query(Task).filter(
        Task.id == task_id,
        Task.user_id == user_id
    ).first()

    if not task_to_delete:
        raise HTTPException(status_code=404, detail="Task not found or unauthorized")

    # 2. מחיקה (DELETE)
    db.delete(task_to_delete)
    db.commit()
    
    # אין צורך להחזיר תוכן עבור 204
    return