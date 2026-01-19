from fastapi import APIRouter
from app.schemas.clinical import ClinicalData

router = APIRouter(tags=["Clinical Data"])

@router.post("/submit")
def submit_clinical_data(data: ClinicalData):
    """
    Clinical examination & lab inputs
    """
    return {
        "status": "received",
        "clinical_data": data.dict()
    }
