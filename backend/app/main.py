from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api import auth, patient, image, clinical, decision

app = FastAPI(
    title="Leprosy AI Clinical Decision Support",
    description="POC backend for leprosy classification & CDS",
    version="1.0"
)

# Enable CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify exact origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/auth")
app.include_router(patient.router, prefix="/patient")
app.include_router(image.router, prefix="/image")
app.include_router(clinical.router, prefix="/clinical")
app.include_router(decision.router, prefix="/decision")
