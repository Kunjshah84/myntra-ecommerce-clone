from rest_framework.viewsets import ModelViewSet
from rest_framework.permissions import AllowAny, IsAdminUser
from .models import Category
from .serializers import CategorySerializer


class CategoryViewSet(ModelViewSet):
    serializer_class = CategorySerializer
    queryset = Category.objects.all()

    def get_queryset(self):
        # Public users only see active categories not shown in header
        if self.action in ["list", "retrieve"]:
            return Category.objects.filter(
                show_in_header=False,
                is_active=True
            )
        return super().get_queryset()

    def get_permissions(self):
        # Only admin can modify
        if self.action in ["create", "update", "partial_update", "destroy"]:
            return [IsAdminUser()]
        return [AllowAny()]