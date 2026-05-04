from django.db.models.signals import post_save, post_delete
from django.dispatch import receiver
from products.models import Product, ProductEmbedding, ProductImageEmbedding

import requests
from io import BytesIO
from PIL import Image
import torch

_text_model = None


def get_text_model():
    global _text_model
    
    if _text_model is None:
        from sentence_transformers import SentenceTransformer
        _text_model = SentenceTransformer("BAAI/bge-small-en-v1.5")    
    return _text_model


_clip_model = None
_clip_processor = None
_device = None


def get_clip_model():
    global _clip_model, _clip_processor, _device
    
    if _clip_model is None:
        from transformers import CLIPProcessor, CLIPModel
        _device = "cuda" if torch.cuda.is_available() else "cpu"
        _clip_model = CLIPModel.from_pretrained("openai/clip-vit-base-patch32")
        _clip_processor = CLIPProcessor.from_pretrained("openai/clip-vit-base-patch32")
        _clip_model.to(_device)
        _clip_model.eval()    
    return _clip_model, _clip_processor, _device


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


def download_image(url):
    headers = {'User-Agent': 'Mozilla/5.0'}
    response = requests.get(url, timeout=15, headers=headers)
    image = Image.open(BytesIO(response.content)).convert('RGB')
    return image


def generate_image_embedding(image):
    model, processor, device = get_clip_model()
    
    inputs = processor(images=image, return_tensors="pt").to(device)
    with torch.no_grad():
        embedding = model.get_image_features(**inputs)
    embedding = embedding / embedding.norm(dim=-1, keepdim=True)
    return embedding.cpu().numpy().flatten().tolist()

def generate_embeddings_for_product(product):
    try:
        model = get_text_model()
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
        
    except Exception as e:
        print(f"✗ Text embedding failed for {product.name}: {e}")
    
    if product.image:
        try:
            ProductImageEmbedding.objects.filter(product=product).delete()
            image = download_image(product.image)
            embedding = generate_image_embedding(image)
            ProductImageEmbedding.objects.create(
                product=product,
                image_url=product.image,
                embedding=embedding
            )
            print(f"save thai gai che{product.name}")
            
        except Exception as e:
            print(f" failed {product.name}: {e}")
    else:
        ProductImageEmbedding.objects.filter(product=product).delete()
        print(f"- No image for: {product.name}")



@receiver(post_save, sender=Product)
def product_saved_handler(instance , **kwargs):
    print('Yes route hit thaty che!!!')
    generate_embeddings_for_product(instance)

