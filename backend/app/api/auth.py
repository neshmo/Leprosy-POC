from fastapi import APIRouter
from app.schemas.auth import LoginRequest

router = APIRouter()

@router.post("/login")
def staff_login(data: LoginRequest):
    if data.username == "admin" and data.password == "admin":
        return {"token": "dummy-token"}
    return {"error": "Invalid credentials"}
