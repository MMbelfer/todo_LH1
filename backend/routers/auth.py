# backend/routers/auth.py

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
# 💡 ייבוא SQLAlchemy
from sqlalchemy.orm import Session
from typing import Dict, Any

# ייבוא יחסי מתוקן
from ..schemas.user import UserCreate, Token 
from ..helpers.auth import get_password_hash, verify_password, create_access_token
# 💡 ייבוא מודל ה-DB ופונקציית הזרקת התלות
from ..database import get_db
from ..models import User 

router = APIRouter(
    prefix="/auth",
    tags=["Authentication (אימות)"]
)

# 🗑️ מוחקים את המילון המזויף (users_db) ואת המונה (next_user_id)
# users_db: Dict[str, Dict[str, Any]] = {}
# next_user_id = 1


# -----------------------------------------------------------------
# 1. POST - הרשמה (Signup)
# -----------------------------------------------------------------
@router.post("/signup", response_model=Token, status_code=status.HTTP_201_CREATED)
# 💡 מוסיפים את ה-Dependency Injection של ה-DB
async def signup(user_in: UserCreate, db: Session = Depends(get_db)):
    
    # 1. בדיקה אם המשתמש כבר קיים (SELECT)
    # db.query(User) - יצירת שאילתה על טבלת User
    # .filter(User.email == user_in.email) - הוספת תנאי WHERE
    # .first() - מחזיר את המשתמש הראשון או None
    db_user = db.query(User).filter(User.email == user_in.email).first()

    if db_user:
        raise HTTPException(status_code=400, detail="Email already registered")

    # 2. יצירת Hash לסיסמה
    hashed_password = get_password_hash(user_in.password)
    
    # 3. יצירת אובייקט מודל חדש (אובייקט Python)
    new_user = User(email=user_in.email, password_hash=hashed_password)
    
    # 4. שמירה בבסיס הנתונים (INSERT)
    db.add(new_user)  # מוסיף את האובייקט לסשן ה-DB
    db.commit()       # מבצע את השינוי בפועל ב-DB
    db.refresh(new_user) # מרענן את האובייקט כדי לקבל את ה-ID החדש שנוצר אוטומטית

    # 5. יצירת טוקן
    access_token = create_access_token(data={"sub": str(new_user.id)})
    return {"access_token": access_token, "token_type": "bearer"}


# -----------------------------------------------------------------
# 2. POST - התחברות (Login)
# -----------------------------------------------------------------
@router.post("/login", response_model=Token)
# 💡 מוסיפים את ה-Dependency Injection של ה-DB
async def login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    
    # 1. אחזור המשתמש מה-DB לפי אימייל (SELECT)
    # form_data.username הוא למעשה ה-email
    db_user = db.query(User).filter(User.email == form_data.username).first()
    
    # 2. בדיקת משתמש וסיסמה
    if not db_user or not verify_password(form_data.password, db_user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    # 3. יצירת טוקן
    access_token = create_access_token(data={"sub": str(db_user.id)})
    return {"access_token": access_token, "token_type": "bearer"}