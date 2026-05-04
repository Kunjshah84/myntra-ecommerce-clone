from django.urls import path
from .views import (
    GetCartView,
    AddToCartView,
    UpdateCartItemView,
    RemoveCartItemView,
    MergeCartView,
)

urlpatterns = [
    path("cart/", GetCartView.as_view()),
    path("cart/add/", AddToCartView.as_view()),
    path("cart/update/", UpdateCartItemView.as_view()),
    path("cart/remove/<int:product_id>/", RemoveCartItemView.as_view()),
    path("cart/merge/", MergeCartView.as_view()),
]