import datetime
import jwt
from pydantic import BaseModel

SECRET_KEY = "telecom-enterprise-secret-key-change-in-prod"
ALGORITHM = "HS256"

class TokenData(BaseModel):
    username: str
    role: str

def create_access_token(data: dict, expires_delta: datetime.timedelta = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.datetime.utcnow() + expires_delta
    else:
        expire = datetime.datetime.utcnow() + datetime.timedelta(minutes=480)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

def decode_access_token(token: str):
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        return TokenData(username=payload.get("sub"), role=payload.get("role", "NETWORK_PLANNER"))
    except Exception:
        return None
