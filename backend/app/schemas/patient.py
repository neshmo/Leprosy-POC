from pydantic import BaseModel
from typing import List


class PatientCreate(BaseModel):
    name: str
    age: int
    gender: str
    symptoms: List[str]
    duration: str
