from langchain_community.document_loaders import PyPDFLoader, TextLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from pathlib import Path


def load_documents():
    docs = []
    base_path = Path(__file__).parent / "knowledge_base"

    if not base_path.exists():
        raise FileNotFoundError(
            "knowledge_base folder not found. "
            "Expected at app/rag/knowledge_base/"
        )

    for file in base_path.iterdir():
        if file.suffix.lower() == ".pdf":
            docs.extend(PyPDFLoader(str(file)).load())
        elif file.suffix.lower() == ".txt":
            docs.extend(TextLoader(str(file)).load())

    splitter = RecursiveCharacterTextSplitter(
        chunk_size=500,
        chunk_overlap=50
    )

    return splitter.split_documents(docs)
