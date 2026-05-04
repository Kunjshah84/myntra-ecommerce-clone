from rest_framework.routers import DefaultRouter
from .views import ProductViewSet , admin_product_list
from django.urls import path
from .views import GenerateDescriptionView


router = DefaultRouter()
router.register(r"products", ProductViewSet, basename="products")

urlpatterns = [
    path('admin', admin_product_list, name='admin-product-list'),
    path("admin/generate-description/", GenerateDescriptionView.as_view(), name="generate-description"),
]
urlpatterns += router.urls