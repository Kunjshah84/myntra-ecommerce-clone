from rest_framework import serializers
from .models import Product
from categoryes.models import Category


class ProductSerializer(serializers.ModelSerializer):
    discounted_price = serializers.SerializerMethodField()

    class Meta:
        model = Product
        fields = "__all__"

    def get_discounted_price(self, obj):
        return obj.get_discounted_price()


class ProductListSerializer(serializers.ModelSerializer):
    discounted_price = serializers.SerializerMethodField()
    category_name = serializers.CharField(source='category.name', read_only=True)

    class Meta:
        model = Product
        exclude = ['updated_at']  
    def get_discounted_price(self, obj):
        return obj.get_discounted_price()
    
class CategoryMinimalSerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ['id', 'name']
from rest_framework import serializers

class GenerateDescriptionSerializer(serializers.Serializer):
    name = serializers.CharField(max_length=255)
    category = serializers.CharField(max_length=255)
    price = serializers.FloatField(min_value=0)
    discount_percent = serializers.FloatField(min_value=0, required=False)
    stock = serializers.IntegerField(min_value=0)
    is_featured = serializers.BooleanField(required=False)
    features = serializers.CharField()   # ✅ ADDED
