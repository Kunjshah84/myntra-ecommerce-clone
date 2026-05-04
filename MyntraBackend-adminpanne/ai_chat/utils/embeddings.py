# ai_chat/utils/embeddings.py

from sentence_transformers import SentenceTransformer

_model = None


def get_model():
    """
    Load SentenceTransformer model only when first needed.
    """
    global _model
    
    if _model is None:
        print("Loading SentenceTransformer model for embeddings...")
        _model = SentenceTransformer("BAAI/bge-small-en-v1.5")
        print("Embedding model loaded!")
    
    return _model


def generate_embedding(text: str):
    model = get_model()
    embedding = model.encode(text)
    return embedding.tolist()