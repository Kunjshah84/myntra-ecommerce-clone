from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.shortcuts import get_object_or_404

from .models import Cart, CartItem
from .serializers import CartSerializer
from products.models import Product


class GetCartView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        cart, _ = Cart.objects.get_or_create(user=request.user)
        serializer = CartSerializer(cart)
        return Response(serializer.data)
    
class AddToCartView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        product_id = request.data.get("product_id")
        quantity = int(request.data.get("quantity", 1))

        product = get_object_or_404(Product, id=product_id)

        cart, _ = Cart.objects.get_or_create(user=request.user)

        discounted_price = product.get_discounted_price()

        cart_item, created = CartItem.objects.get_or_create(
            cart=cart,
            product=product,
            defaults={"price_at_time": discounted_price, "quantity": quantity}
        )

        if not created:
            cart_item.quantity += quantity
            cart_item.save()

        return Response({"message": "Item added to cart"})
    
class UpdateCartItemView(APIView):
    permission_classes = [IsAuthenticated]

    def patch(self, request):
        product_id = request.data.get("product_id")
        quantity = int(request.data.get("quantity"))

        cart = get_object_or_404(Cart, user=request.user)
        cart_item = get_object_or_404(
            CartItem, cart=cart, product_id=product_id
        )

        cart_item.quantity = quantity
        cart_item.save()

        return Response({"message": "Quantity updated"})
    
class RemoveCartItemView(APIView):
    permission_classes = [IsAuthenticated]
    # print("bro")

    def delete(self, request, product_id):   # ← or pk
        cart = get_object_or_404(Cart, user=request.user)
        cart_item = get_object_or_404(CartItem, cart=cart, product_id=product_id)
        cart_item.delete()
        return Response(status=204)          # common for DELETE
    
class MergeCartView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        items = request.data.get("items", [])

        cart, _ = Cart.objects.get_or_create(user=request.user)

        for item in items:
            product = get_object_or_404(Product, id=item["product_id"])
            quantity = item["quantity"]

            discounted_price = product.get_discounted_price()

            cart_item, created = CartItem.objects.get_or_create(
                cart=cart,
                product=product,
                defaults={"price_at_time": discounted_price, "quantity": quantity}
            )

            if not created:
                cart_item.quantity += quantity
                cart_item.save()

        return Response({"message": "Cart merged successfully"})