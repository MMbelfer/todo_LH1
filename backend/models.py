# backend/models.py
from sqlalchemy import Column, Integer, String, Boolean, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from datetime import datetime
# ייבוא מחלקת הבסיס שהגדרנו ב-database.py
from .database import Base 

# ----------------- 1. טבלת משתמשים (Users) -----------------
class User(Base):
    """מודל SQLAlchemy לטבלת המשתמשים."""
    __tablename__ = "users"
    
    # 💡 העמודה הראשית: מפתח ראשי (Primary Key)
    id = Column(Integer, primary_key=True, index=True)
    # 💡 עמודת האימייל: חייבת להיות ייחודית (Unique)
    email = Column(String, unique=True, index=True)
    # 💡 עמודת Hash הסיסמה
    password_hash = Column(String)
    
    # קשרים (Relationships):
    # 1. קשר 1:N (משתמש אחד למשימות רבות)
    tasks = relationship("Task", back_populates="owner")
    # 2. קשר לטוקנים שלנו (לצורך Refresh Token)
    refresh_tokens = relationship("RefreshToken", back_populates="user")
    
# ----------------- 2. טבלת משימות (Tasks) -----------------
class Task(Base):
    """מודל SQLAlchemy לטבלת המשימות."""
    __tablename__ = "tasks"
    
    id = Column(Integer, primary_key=True, index=True)
    # ⬅️ מפתח זר (Foreign Key): מקשר כל משימה לטבלת users
    user_id = Column(Integer, ForeignKey("users.id")) 
    
    title = Column(String(255), index=True)
    # Text מתאים לתוכן ארוך יותר (תיאור)
    description = Column(Text, nullable=True) 
    is_completed = Column(Boolean, default=False)
    
    # עמודות תאריך מוגדרות אוטומטית:
    created_at = Column(DateTime, default=datetime.now)
    updated_at = Column(DateTime, default=datetime.now, onupdate=datetime.now)
    
    # קשר חזרה למודל User (יחס N:1)
    owner = relationship("User", back_populates="tasks")

# ----------------- 3. טבלת Refresh Tokens (לניהול סשנים מאובטחים) -----------------
class RefreshToken(Base):
    """מודל לטבלת ה-Refresh Tokens (נשתמש בזה בשלב מתקדם יותר)."""
    __tablename__ = "refresh_tokens"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    # שומר את ה-Hash של הטוקן ב-DB
    token = Column(String, unique=True, index=True) 
    expires_at = Column(DateTime)
    is_revoked = Column(Boolean, default=False)
    
    user = relationship("User", back_populates="refresh_tokens")