# backend/routers/auth.py
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from typing import Dict, Any

from schemas.user import UserCreate, Token
from helpers.auth import get_password_hash, verify_password, create_access_token

router = APIRouter(
    prefix="/auth",
    tags=["Authentication (אימות)"]
)

# מדמה בסיס נתונים של משתמשים: {email: {id: 1, email: "...", password_hash: "..."}}
users_db: Dict[str, Dict[str, Any]] = {}
next_user_id = 1

# -----------------------------------------------------------------
# 1. POST - הרשמה (Signup)
# -----------------------------------------------------------------
@router.post("/signup", response_model=Token, status_code=status.HTTP_201_CREATED)
async def signup(user_in: UserCreate):
    global next_user_id

    if user_in.email in users_db:
        raise HTTPException(status_code=400, detail="Email already registered")

    # יצירת Hash לסיסמה
    hashed_password = get_password_hash(user_in.password)
    
    # שמירה בבסיס הנתונים המזויף
    new_user = {
        "id": next_user_id,
        "email": user_in.email,
        "password_hash": hashed_password
    }
    users_db[user_in.email] = new_user
    next_user_id += 1
    
    # יצירת טוקן
    access_token = create_access_token(data={"sub": str(new_user["id"])})
    return {"access_token": access_token}

# -----------------------------------------------------------------
# 2. POST - התחברות (Login)
# -----------------------------------------------------------------
@router.post("/login", response_model=Token)
async def login(form_data: OAuth2PasswordRequestForm = Depends()):
    user_data = users_db.get(form_data.username) # form_data.username הוא למעשה ה-email
    
    if not user_data or not verify_password(form_data.password, user_data["password_hash"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
        
    # יצירת טוקן
    access_token = create_access_token(data={"sub": str(user_data["id"])})
    return {"access_token": access_token}