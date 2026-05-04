# ai_chat/scripts/generate_image_embeddings.py

import os
import sys
import django
import requests
from io import BytesIO
from PIL import Image
import torch
from transformers import CLIPProcessor, CLIPModel

sys.path.append(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backendMyntra.settings')
django.setup()

from products.models import Product, ProductImageEmbedding


print("Loading CLIP model...")
device = "cuda" if torch.cuda.is_available() else "cpu"
model = CLIPModel.from_pretrained("openai/clip-vit-base-patch32")
processor = CLIPProcessor.from_pretrained("openai/clip-vit-base-patch32")
model.to(device)
model.eval()
print(f"Model loaded on {device}!")


def download_image(url):
    headers = {'User-Agent': 'Mozilla/5.0'}
    response = requests.get(url, timeout=15, headers=headers)
    image = Image.open(BytesIO(response.content)).convert('RGB')
    return image


def generate_embedding(image):
    inputs = processor(images=image, return_tensors="pt").to(device)
    with torch.no_grad():
        embedding = model.get_image_features(**inputs)
    embedding = embedding / embedding.norm(dim=-1, keepdim=True)
    return embedding.cpu().numpy().flatten().tolist()


products = Product.objects.filter(image__isnull=False).exclude(image='')
total = products.count()
success = 0

print(f"\nProcessing {total} products...\n")

for idx, product in enumerate(products, 1):
    
    if ProductImageEmbedding.objects.filter(product=product).exists():
        print(f"{idx}/{total} - Skipped: {product.name}")
        continue
    
    try:
        image = download_image(product.image)
        embedding = generate_embedding(image)
        
        ProductImageEmbedding.objects.create(
            product=product,
            image_url=product.image,
            embedding=embedding
        )
        
        success += 1
        print(f"{idx}/{total} - ✓ {product.name}")
        
    except Exception as e:
        print(f"{idx}/{total} - ✗ {product.name}: {e}")

print(f"\nDone! Processed {success}/{total}")