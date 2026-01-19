from fastapi import APIRouter
from app.services.decision_service import generate_decision

router = APIRouter(tags=["Clinical Decision Support"])

@router.post("/final")
def final_decision(payload: dict):
    """
    Combines:
    - Patient history summary
    - Image classifier output
    - Clinical + lab results
    """

    history = payload.get("history")
    image_result = payload.get("image")
    clinical_data = payload.get("clinical")

    if not all([history, image_result, clinical_data]):
        return {"error": "Missing required inputs"}

    decision = generate_decision(
        patient_summary=history,
        image_result=image_result,
        clinical_data=clinical_data
    )

    return {
        "clinical_decision_support": decision,
        "disclaimer": (
            "This output is for clinical decision support only "
            "and does not replace professional medical judgment."
        )
    }
