# backend/schemas/user.py
from pydantic import BaseModel, Field
from typing import Optional

# 1. סכמה לבקשת הרשמה (Signup)
class UserCreate(BaseModel):
    email: str = Field(..., example="test@example.com")
    password: str = Field(..., min_length=6, example="secret123")

# 2. סכמה למשתמש בבסיס הנתונים (או בתגובה)
class UserInDB(BaseModel):
    id: int
    email: str

# 3. סכמה עבור הטוקן המוחזר (לאחר Login/Signup)
class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"

# 4. סכמה לנתוני הטוקן (ה-Payload)
class TokenData(BaseModel):
    user_id: Optional[int] = None