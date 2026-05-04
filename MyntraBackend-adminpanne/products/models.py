from django.db import models

# Create your models here.
from django.db import models
from django.utils.text import slugify
from categoryes.models import Category
from pgvector.django import VectorField



class Product(models.Model):
    name = models.CharField(max_length=255)
    slug = models.SlugField(unique=True, blank=True)

    category = models.ForeignKey(
        Category,
        on_delete=models.CASCADE,
        related_name="products"
    )

    description = models.TextField(blank=True)

    price = models.DecimalField(max_digits=10, decimal_places=2)

    discount_percent = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        default=0.00
    )

    stock = models.PositiveIntegerField(default=0)

    is_available = models.BooleanField(default=True)
    is_featured = models.BooleanField(default=False)

    image = models.URLField(blank=True, null=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name)
        super().save(*args, **kwargs)

    def get_discounted_price(self):
        if self.discount_percent > 0:
            discount_amount = (self.discount_percent / 100) * self.price
            return self.price - discount_amount
        return self.price

    def __str__(self):
        return self.name
    

# This is the table for the like embadings..!

class ProductEmbedding(models.Model):

    product = models.OneToOneField(
        Product,
        on_delete=models.CASCADE,
        related_name="embedding"
    )

    embedding = VectorField(dimensions=384)

    # searchable metadata
    product_name = models.CharField(max_length=255)
    description = models.TextField(blank=True, null=True)

    price = models.DecimalField(max_digits=10, decimal_places=2)
    discount_percent = models.DecimalField(max_digits=5, decimal_places=2)

    is_featured = models.BooleanField(default=False)

    category = models.ForeignKey(
        Category,
        on_delete=models.CASCADE
    )

    is_available = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "product_embeddings"

        indexes = [
            models.Index(fields=["price"]),
            models.Index(fields=["discount_percent"]),
            models.Index(fields=["is_featured"]),
            models.Index(fields=["category"]),
            models.Index(fields=["is_available"]),
        ]

    def __str__(self):
        return f"Embedding for {self.product_name}"
    
class ProductImageEmbedding(models.Model):
 
    product = models.ForeignKey(
        Product,
        on_delete=models.CASCADE,
        related_name="image_embeddings"
    )
 
    image_url = models.URLField()
 
    embedding = VectorField(dimensions=512)  # CLIP uses 512
 
    created_at = models.DateTimeField(auto_now_add=True)
 
    class Meta:
        db_table = "product_image_embeddings"
 
    def __str__(self):
        return f"Embedding for {self.product.name}"
    
