from fastapi import FastAPI
from routers import tasks 
from routers import auth # <-- מחזירים את הייבוא!

# הגדרת metadata לפרויקט כפי שהמלצנו
description = """
שרת משימות (To-Do List) מבוסס FastAPI ו-PostgreSQL.
"""

app = FastAPI(
    title="To-Do List API (FastAPI)",
    description=description,
    version="1.0.0",
)

# הוספת הראוטרים עם הגרסה /v1
# כל הנתיבים ב-tasks.py יקבלו את הקידומת /v1
app.include_router(tasks.router, prefix="/v1")

app.include_router(auth.router, prefix="/v1") # <-- מחזירים את הראוטר!

# נתיב בסיסי לבדיקת תקינות
@app.get("/")
def read_root():
    return {"message": "Welcome to the To-Do List API v1"}
