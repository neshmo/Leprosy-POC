from app.rag.vector_store import load_vector_store


def retrieve_context(query: str, k: int = 3) -> str:
    db = load_vector_store()
    docs = db.similarity_search(query, k=k)

    return "\n".join([doc.page_content for doc in docs])
