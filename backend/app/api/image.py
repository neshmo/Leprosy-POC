from fastapi import APIRouter, UploadFile, File, HTTPException
from app.models.yolo.infer import predict_leprosy
import shutil
import uuid
import os

router = APIRouter(tags=["Image Classification"])

UPLOAD_DIR = "uploads/images"
os.makedirs(UPLOAD_DIR, exist_ok=True)


@router.post("/upload")
def upload_image(file: UploadFile = File(...)):
    """
    Uploads an image and returns:
    - leprosy / non-leprosy
    - confidence score
    """

    if not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="Invalid image file")

    filename = f"{uuid.uuid4()}_{file.filename}"
    file_path = os.path.join(UPLOAD_DIR, filename)

    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    result = predict_leprosy(file_path)

    return {
        "image_path": file_path,
        "prediction": result["prediction"],
        "confidence": result["confidence"]
    }
