import os
import sys
from pathlib import Path
import django

# Get project root directory
BASE_DIR = Path(__file__).resolve().parents[2]

# Add project root to Python path
sys.path.append(str(BASE_DIR))

# Set Django settings module
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "backendMyntra.settings")

django.setup()

from sentence_transformers import SentenceTransformer
from products.models import Product, ProductEmbedding
_model = None  


def get_model():
    """
    Lazy load the SentenceTransformer model.
    Only loads once, then returns cached version.
    """
    global _model
    
    if _model is None:
        print("Loading SentenceTransformer model...")
        _model = SentenceTransformer("BAAI/bge-small-en-v1.5")
        print("Model loaded successfully!")
    
    return _model

def create_embedding_text(product):
    text = f"""
    Product Name: {product.name}

    Category: {product.category.name}

    Description: {product.description}

    Price: {product.price}

    Discount: {product.discount_percent} percent

    Featured Product: {product.is_featured}
    """
    return text


def embed_products():
    # Get model using lazy loader
    model = get_model()  # ← Changed: use function instead of global variable
    
    products = Product.objects.all()

    for product in products:
        text = create_embedding_text(product)
        
        embedding = model.encode(text).tolist()

        ProductEmbedding.objects.update_or_create(
            product=product,
            defaults={
                "embedding": embedding,
                "product_name": product.name,
                "description": product.description,
                "price": product.price,
                "discount_percent": product.discount_percent,
                "is_featured": product.is_featured,
                "category": product.category,
                "is_available": product.is_available
            }
        )

        # print(f"Embedded product: {product.name}")


if __name__ == "__main__":
    embed_products()