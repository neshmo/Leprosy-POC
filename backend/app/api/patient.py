from fastapi import APIRouter
from app.schemas.patient import PatientCreate

router = APIRouter(tags=["Patient"])

@router.post("/register")
def register_patient(data: PatientCreate):
    return {
        "patient_id": "PAT-001",
        "message": "Patient registered successfully"
    }
