# backend/helpers/auth.py
from datetime import datetime, timedelta
from typing import Optional
from fastapi import Depends, HTTPException
from fastapi.security import OAuth2PasswordBearer
from passlib.context import CryptContext
from jose import JWTError, jwt

# הגדרות סוד וזמן תפוגה (SECRET ו-ALGORITHM)
SECRET_KEY = "YOUR_SUPER_SECRET_KEY_GOES_HERE" # **שנה סוד זה בייצור!**
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30

# הקשר Hashing עבור סיסמאות
# דורש התקנה: pip install passlib bcrypt
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# סכמת OAuth2PasswordBearer (לצורך Dependency injection)
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/v1/auth/login")

# -----------------------------------------------------------------
# פונקציות Hashing לסיסמאות
# -----------------------------------------------------------------

def verify_password(plain_password, hashed_password):
    return pwd_context.verify(plain_password, hashed_password)
def get_password_hash(password: str) -> str:
    # 💡 זה התיקון המדויק: מקדדים ל-UTF-8 ואז חותכים את רצף הבתים ל-72 בתים.
    safe_password_bytes = password.encode('utf-8')[:72]
    
    # bcrypt דורש string, לכן אנחנו מפענחים חזרה.
    # אנחנו יודעים שזה בטוח כי חתכנו ל-72 בתים, ו-bcrypt יקבל רק את זה.
    safe_password_str = safe_password_bytes.decode('utf-8', 'ignore') 
    
    return pwd_context.hash(safe_password_str)
# -----------------------------------------------------------------
# פונקציות JWT
# -----------------------------------------------------------------

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

# -----------------------------------------------------------------
# פונקציית Dependency: קבלת ID המשתמש מהטוקן
# -----------------------------------------------------------------

def get_current_user_id(token: str = Depends(oauth2_scheme)):
    # אובייקט שגיאה מוגדר מראש
    credentials_exception = HTTPException(
        status_code=401,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    
    try:
        # פענוח הטוקן
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id: int = payload.get("sub") # 'sub' אמור להכיל את ה-user_id
        if user_id is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception
    
    return user_id # מחזיר את ה-user_id המאומת