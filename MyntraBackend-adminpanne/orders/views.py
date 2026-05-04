from django.shortcuts import render

# Create your views here.
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.shortcuts import get_object_or_404
from django.db import transaction

from cart.models import Cart
from addresses.models import Address
from .models import Order, OrderItem
from .serializers import OrderSerializer, CreateOrderSerializer


class CreateOrderView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = CreateOrderSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        address_id = serializer.validated_data["address_id"]
        payment_method = serializer.validated_data["payment_method"]

        user = request.user

        address = get_object_or_404(Address, id=address_id, user=user)
        cart = get_object_or_404(Cart, user=user)

        cart_items = cart.items.all()

        if not cart_items.exists():
            return Response({"error": "Cart is empty"}, status=400)

        total_amount = 0
        for item in cart_items:
            total_amount += item.price_at_time * item.quantity

        with transaction.atomic():
            order = Order.objects.create(
                user=user,
                address=address,
                payment_method=payment_method,
                total_amount=total_amount
            )

            for item in cart_items:
                OrderItem.objects.create(
                    order=order,
                    product=item.product,
                    quantity=item.quantity,
                    price=item.price_at_time
                )

            cart_items.delete()

        return Response(OrderSerializer(order).data, status=201)
    
class MyOrdersView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        orders = Order.objects.filter(user=request.user).order_by("-created_at")
        serializer = OrderSerializer(orders, many=True)
        return Response(serializer.data)