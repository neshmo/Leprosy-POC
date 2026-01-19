from pydantic import BaseModel

class ClinicalData(BaseModel):
    nerve_involvement: bool
    sensory_loss: bool
    slit_skin_smear: str
