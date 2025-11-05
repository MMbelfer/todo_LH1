# backend/database.py
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, DeclarativeBase
from dotenv import load_dotenv
import os
from typing import Generator

# טעינת משתני סביבה (יטען את DATABASE_URL מ-.env)
load_dotenv()

# קבלת כתובת ה-DB (אם לא נמצא, נשתמש ב-SQLite כברירת מחדל)
DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./db.sqlite3") 

# הגדרות Engine (מנוע החיבור)
# connect_args={"check_same_thread": False} נדרש עבור SQLite
engine = create_engine(
    DATABASE_URL, 
    connect_args={"check_same_thread": False}
)

# הגדרות SessionMaker - זה יספק את אובייקט הסשן לכל בקשה
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# מחלקת בסיס לכל המודלים שלנו (הטבלאות)
class Base(DeclarativeBase):
    pass

# Dependency Function: יצירת סשן DB עבור כל בקשה (RAII pattern)
# FastAPI ישתמש בזה כדי לפתוח ולסגור את החיבור ל-DB אוטומטית.
def get_db() -> Generator[SessionLocal, None, None]:
    db = SessionLocal()
    try:
        yield db # מספק את אובייקט הסשן לפונקציית הראוטר
    finally:
        db.close() # סוגר את החיבור לאחר שהבקשה הסתיימה

# פונקציה ליצירת כל הטבלאות (נשתמש בה ב-main.py)
def create_db_and_tables():
    # חשוב: ייבוא המודלים נדרש כאן כדי ש-SQLAlchemy יכיר את הטבלאות
    from . import models 
    Base.metadata.create_all(bind=engine)