# ai_chat/tools/image_search.py

import base64
from io import BytesIO
from PIL import Image
import torch
from products.models import ProductImageEmbedding
from pgvector.django import CosineDistance

# Global variables for lazy loading
_model = None
_processor = None
_device = None


def get_clip():
    """
    Lazy load CLIP model and processor.
    Only loads when first called, not at import time.
    """
    global _model, _processor, _device
    
    if _model is None:
        from transformers import CLIPProcessor, CLIPModel
        
        print("Loading CLIP model for image search...")
        _device = "cuda" if torch.cuda.is_available() else "cpu"
        _model = CLIPModel.from_pretrained("openai/clip-vit-base-patch32")
        _processor = CLIPProcessor.from_pretrained("openai/clip-vit-base-patch32")
        _model.to(_device)
        _model.eval()
        print(f"CLIP model loaded on {_device}!")
    
    return _model, _processor, _device


def decode_base64_image(base64_string):
    if "," in base64_string:
        base64_string = base64_string.split(",")[1]
    
    image_bytes = base64.b64decode(base64_string)   
    image = Image.open(BytesIO(image_bytes)).convert("RGB")
    return image


def generate_embedding(image):
    """
    Generate CLIP embedding for an image
    """
    model, processor, device = get_clip()
    
    inputs = processor(images=image, return_tensors="pt").to(device)
    
    with torch.no_grad():
        embedding = model.get_image_features(**inputs)
    
    embedding = embedding / embedding.norm(dim=-1, keepdim=True)
    return embedding.cpu().numpy().flatten().tolist()


def image_similarity_search(base64_string, limit=5):
    """
    Find similar products based on image
    """
    print("There is in the tool for the image..!")
    try:
        image = decode_base64_image(base64_string)
        query_embedding = generate_embedding(image)
        
        similar_embeddings = ProductImageEmbedding.objects.annotate(
            distance=CosineDistance("embedding", query_embedding)
        ).order_by("distance")[:limit]
        
        products = []
        
        for item in similar_embeddings:
            product = item.product
            
            products.append({
                "name": product.name,
                "price": float(product.price),  
                "discount": product.discount_percent,
            })
            
        return products
    
    except Exception as e:
        print(f"Error in image similarity search: {e}")
        return []