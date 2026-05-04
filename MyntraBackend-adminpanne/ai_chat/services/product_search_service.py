from pgvector.django import CosineDistance
from ai_chat.utils.embeddings import generate_embedding
from products.models import ProductEmbedding
from categoryes.models import Category


def search_products(query, filters=None, limit=10):
    """
    Hybrid product search using:
    1. metadata filters
    2. vector similarity
    """

    if filters is None:
        filters = {}

    query_embedding = generate_embedding(query)

    queryset = ProductEmbedding.objects.filter(is_available=True)


    if "max_price" in filters:
        queryset = queryset.filter(price__lte=filters["max_price"])

    if "min_price" in filters:
        queryset = queryset.filter(price__gte=filters["min_price"])

    if filters.get("featured"):
        queryset = queryset.filter(is_featured=True)

    if filters.get("discounted"):
        queryset = queryset.filter(discount_percent__gt=0)

    if "category" in filters:
        try:
            category = Category.objects.get(name__iexact=filters["category"])
            queryset = queryset.filter(category=category)
        except Category.DoesNotExist:
            pass

    if "limit" in filters:
        limit = filters["limit"]


    queryset = queryset.annotate(
        distance=CosineDistance("embedding", query_embedding)
    ).order_by("distance")[:limit]


    products = []

    for item in queryset:

        product = item.product

        discounted_price = product.get_discounted_price()

        products.append({
            "id": product.id,
            "name": product.name,
            "price": float(product.price),
            "discount_percent": float(product.discount_percent),
            "discounted_price": float(discounted_price),
            "image": product.image,
            "category": product.category.name
        })

    return products