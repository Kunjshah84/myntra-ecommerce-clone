from rest_framework.viewsets import ModelViewSet
from rest_framework.permissions import AllowAny, IsAdminUser
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.filters import SearchFilter, OrderingFilter
from rest_framework.response import Response
from rest_framework.decorators import api_view, permission_classes
from rest_framework import status
from cart.models import CartItem 
from django.contrib.admin.views.decorators import staff_member_required
from .models import Product
from .serializers import ProductSerializer , GenerateDescriptionSerializer
from .filters import ProductFilter
from categoryes.models import Category
from .models import Product
from .serializers import ProductListSerializer , CategoryMinimalSerializer
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated, IsAdminUser
from .services.ai_service import generate_product_description





class ProductViewSet(ModelViewSet):
    serializer_class = ProductSerializer
    queryset = Product.objects.all()    
    lookup_field = "slug"

    filter_backends = [
        DjangoFilterBackend,
        SearchFilter,
        OrderingFilter,
    ]

    filterset_class = ProductFilter
    search_fields = ["name", "description" , "slug"]
    ordering_fields = ["price", "created_at", "stock"]
    ordering = ["-created_at"]

    def get_queryset(self):
        queryset = super().get_queryset()

        category_slug = self.request.query_params.get("category")

        if category_slug:
            try:
                category = Category.objects.get(slug=category_slug)
            except Category.DoesNotExist:
                return queryset.none()

            category_ids = self.get_all_child_categories(category)
            queryset = queryset.filter(category__in=category_ids)

        return queryset

    def get_all_child_categories(self, category):
        ids = [category.id]
        for child in category.children.all():
            ids.extend(self.get_all_child_categories(child))
        return ids

    def get_permissions(self):
        if self.action in ["create", "update", "partial_update", "destroy"]:
            return [IsAdminUser()]
        return [AllowAny()]
    
    def retrieve(self, request, *args, **kwargs):
        instance = self.get_object()
        serializer = self.get_serializer(instance)
        data = serializer.data 

        user = request.user
        if user.is_authenticated:
            try:
                cart_item = CartItem.objects.filter(
                    cart__user=user,
                    product=instance
                ).first()
                data["cart_quantity"] = cart_item.quantity if cart_item else 0
            except Exception as e:
                print("Cart quantity lookup error:", e)
                data["cart_quantity"] = 0
        else:
            data["cart_quantity"] = 0

        return Response(data, status=status.HTTP_200_OK)
    

@api_view(['GET'])
@permission_classes([IsAdminUser])
def admin_product_list(request):
    products = Product.objects.all()  
    serializer = ProductListSerializer(products, many=True)
    categories = Category.objects.all()
    category_serializer = CategoryMinimalSerializer(categories, many=True)
    return Response({
        'success': True,
        'products': {
            'count': products.count(),
            'data': serializer.data
        },
        'categories': {
            'count': categories.count(),
            'data': category_serializer.data
        }
    }, status=status.HTTP_200_OK)

class GenerateDescriptionView(APIView):
    permission_classes = [IsAuthenticated, IsAdminUser]
    

    def post(self, request):
        serializer = GenerateDescriptionSerializer(data=request.data)
        print("yes in the post")

        if not serializer.is_valid():
            return Response(
                {"success": False, "errors": serializer.errors},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            description = generate_product_description(serializer.validated_data)
            print(description)

            return Response(
                {
                    "success": True,
                    "description": description
                },
                status=status.HTTP_200_OK
            )

        except Exception as e:
            print("AI ERROR:", str(e))  

            return Response(
                {
                    "success": False,
                    "message": "AI generation failed"
                },
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


