from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime

# 1. מודל בסיסי ליצירת משימה (נתונים שהלקוח שולח)
class TaskBase(BaseModel):
    # שימוש ב-snake_case עבור שמות השדות, כפי שנהוג ב-Python
    # ה-title הוא שדה חובה
    title: str = Field(..., max_length=255)
    # ה-description הוא אופציונלי
    description: Optional[str] = None
    
# 2. מודל ליצירת משימה - יורש מ-TaskBase
# זהו המבנה שיגיע ב-POST /v1/tasks
class TaskCreate(TaskBase):
    pass # כרגע אין שדות נוספים מעבר ל-Base

# 3. מודל לעדכון משימה
# נשתמש בו עבור PATCH, שכן כל השדות הם אופציונליים לעדכון חלקי
class TaskUpdate(TaskBase):
    # ניתן לעדכן את סטטוס ההשלמה
    is_completed: Optional[bool] = None
    
    # הופך את כל שדות האב לאופציונליים (לא נדרש לשלוח את כולם)
    class Config:
        extra = "allow" # מאפשר שדות נוספים (לא חובה)

# 4. מודל תגובה (מה שהשרת מחזיר ללקוח)
# זהו המבנה המלא של המשימה כפי שהוא מאוחסן בבסיס הנתונים
class Task(TaskBase):
    # שימוש ב-int ל-ID, FastAPI יטפל ב-JSON ללקוח
    id: int
    user_id: int
    is_completed: bool = False
    
    # תאריכים מוגדרים כאובייקט datetime של Python
    created_at: datetime
    updated_at: datetime
    
    # הגדרת Config המאפשרת למודל לקבל נתונים מאובייקט SQLAlchemy (או כל ORM)
    class Config:
        from_attributes = True