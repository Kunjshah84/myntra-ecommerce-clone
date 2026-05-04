# ai_chat/tools/document_search.py

from pgvector.django import CosineDistance
from sentence_transformers import SentenceTransformer
from documents.models import DocumentVector

# Step 1: Cache variable (starts as None)
_model = None


# Step 2: Lazy loader function
def get_model():
    """
    Load SentenceTransformer model only when first needed.
    Subsequent calls return cached model.
    """
    global _model
    
    if _model is None:
        print("Loading SentenceTransformer model for document search...")
        _model = SentenceTransformer("BAAI/bge-small-en-v1.5")
        print("Document search model loaded!")
    
    return _model


# Step 3: Use lazy loader in your function
def search_documents(query, limit=5):
    
    model = get_model()  # ← Only loads on first call
    query_embedding = model.encode(query).tolist()

    results = (
        DocumentVector.objects
        .annotate(distance=CosineDistance("embedding", query_embedding))
        .order_by("distance")[:limit]
    )

    chunks = [r.chunk_content for r in results]
    context = "\n\n".join(chunks)

    return context