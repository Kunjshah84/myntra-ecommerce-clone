from django.urls import path
from .views import upload_document

urlpatterns = [
    path("documents/upload", upload_document),
]