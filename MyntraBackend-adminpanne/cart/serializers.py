from rest_framework import serializers
from .models import Cart, CartItem
from products.models import Product
from decimal import Decimal



class CartItemSerializer(serializers.ModelSerializer):
    product_id = serializers.IntegerField(source="product.id", read_only=True)
    product_name = serializers.CharField(source="product.name", read_only=True)
    product_image = serializers.CharField(source="product.image", read_only=True)

    price_per_unit = serializers.DecimalField(
        source="price_at_time",
        max_digits=10,
        decimal_places=2,
        read_only=True
    )

    subtotal = serializers.SerializerMethodField()
    discount_per_item = serializers.SerializerMethodField()

    class Meta:
        model = CartItem
        fields = [
            "id",
            "product_id",
            "product_name",
            "product_image",
            "quantity",
            "price_per_unit",
            "subtotal",
            "discount_per_item",
        ]

    def get_subtotal(self, obj):
        return obj.quantity * obj.price_at_time

    def get_discount_per_item(self, obj):
        original_price = obj.product.price
        discounted_price = obj.price_at_time
        return (original_price - discounted_price) * obj.quantity
    

class CartSerializer(serializers.ModelSerializer):
    items = CartItemSerializer(many=True, read_only=True)
    summary = serializers.SerializerMethodField()

    class Meta:
        model = Cart
        fields = ["items", "summary"]

    def get_summary(self, obj):
        total_items = 0
        subtotal = 0
        total_discount = 0

        for item in obj.items.all():
            total_items += item.quantity
            subtotal += item.quantity * item.price_at_time
            total_discount += (
                (item.product.price - item.price_at_time)
                * item.quantity
            )

        tax = subtotal * Decimal("0.18")
        shipping = 0
        grand_total = subtotal + tax + shipping

        return {
            "total_items": total_items,
            "subtotal": subtotal,
            "total_discount": total_discount,
            "tax": tax,
            "shipping": shipping,
            "grand_total": grand_total,
        }