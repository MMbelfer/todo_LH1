from fastapi import FastAPI
# 💡 ייבוא נדרש עבור CORS
from fastapi.middleware.cors import CORSMiddleware
from .database import create_db_and_tables
from .routers import tasks 
from .routers import auth

# הגדרת metadata לפרויקט כפי שהמלצנו
description = """
שרת משימות (To-Do List) מבוסס FastAPI ו-PostgreSQL.
"""

app = FastAPI(
    title="To-Do List API (FastAPI)",
    description=description,
    version="1.0.0",
)

# -----------------------------------------------------------------
# 🔑 הוספת CORS Middleware (תיקון שגיאת 405 Method Not Allowed)
# -----------------------------------------------------------------
# ⚠️ אנו משתמשים ב"*" בפיתוח. בסביבת Production, ציין את כתובת ה-Frontend המדויקת שלך.
origins = [
    "http://localhost",
    "http://localhost:3000",  # כתובת נפוצה ל-Frontend
    "http://127.0.0.1:3000",
    "*"  # מאפשר גישה מכל דומיין.
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],  # מאפשר את כל השיטות כולל OPTIONS
    allow_headers=["*"],
)
# -----------------------------------------------------------------


# 💡 הפעלת יצירת הטבלאות לפני הפעלת השרת
# @app.on_event("startup") היא הדרך הנכונה לבצע פעולות אתחול
@app.on_event("startup")
def on_startup():
    create_db_and_tables()

# הוספת הראוטרים עם הגרסה /v1
# כל הנתיבים ב-tasks.py יקבלו את הקידומת /v1
app.include_router(tasks.router, prefix="/v1")

app.include_router(auth.router, prefix="/v1")

# נתיב בסיסי לבדיקת תקינות
@app.get("/")
def read_root():
    return {"message": "Welcome to the To-Do List API v1"}