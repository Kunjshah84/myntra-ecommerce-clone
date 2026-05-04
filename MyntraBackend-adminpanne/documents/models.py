from django.db import models

# Create your models here.
from django.db import models
from django.contrib.auth.models import User
from pgvector.django import VectorField
from django.conf import settings


class Document(models.Model):

    FILE_TYPES = (
        ("pdf", "PDF"),
        ("txt", "Text"),
    )
    

    title = models.CharField(max_length=255)

    file = models.FileField(upload_to="documents/")

    file_type = models.CharField(max_length=10, choices=FILE_TYPES)

    uploaded_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE
    )

    uploaded_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.title


class DocumentVector(models.Model):

    document = models.ForeignKey(
        Document,
        on_delete=models.CASCADE,
        related_name="vectors"
    )

    chunk_content = models.TextField()

    embedding = VectorField(dimensions=384)

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Vector for {self.document.title}"