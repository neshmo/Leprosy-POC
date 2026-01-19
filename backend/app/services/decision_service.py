from app.models.llm.gemini_client import call_gemini
from app.rag.retriever import retrieve_context


def generate_decision(patient_summary, image_result, clinical_data):
    # Query for RAG
    rag_query = (
        f"Leprosy screening, diagnosis guidelines, and referral criteria. "
        f"Image prediction: {image_result.get('prediction')}"
    )

    retrieved_context = retrieve_context(rag_query)

    prompt = f"""
You are a clinical decision support system.

IMPORTANT:
- Use ONLY the provided WHO guideline context
- Do NOT diagnose
- Do NOT prescribe treatment

WHO GUIDELINE CONTEXT:
{retrieved_context}

PATIENT HISTORY:
{patient_summary}

IMAGE SCREENING OUTPUT:
Prediction: {image_result.get("prediction")}
Confidence: {image_result.get("confidence")}

CLINICAL FINDINGS:
{clinical_data}

TASK:
1. Interpret screening result cautiously
2. Suggest next diagnostic steps
3. Highlight referral criteria
4. Cite WHO principles indirectly
"""

    return call_gemini(prompt)
