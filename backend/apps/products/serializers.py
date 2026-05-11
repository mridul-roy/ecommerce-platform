# backend/apps/products/serializers.py
"""
Product Serializers
Handles data validation and transformation for Product API
"""

from rest_framework import serializers
from .models import (
    Category, Brand, Product, ProductImage,
    ProductVariant, Inventory, ProductSpecification
)


class CategorySerializer(serializers.ModelSerializer):
    """
    Category Serializer - Full details
    """
    children = serializers.SerializerMethodField()
    product_count = serializers.SerializerMethodField()
    full_path = serializers.SerializerMethodField()

    class Meta:
        model = Category
        fields = [
            'id',
            'name',
            'slug',
            'parent',
            'description',
            'image',
            'icon',
            'is_active',
            'display_order',
            'children',
            'product_count',
            'full_path',
        ]

    def get_children(self, obj):
        """Get child categories"""
        children = obj.children.filter(is_active=True)
        return CategoryMiniSerializer(children, many=True).data

    def get_product_count(self, obj):
        return obj.get_products_count()

    def get_full_path(self, obj):
        return obj.get_full_path()


class CategoryMiniSerializer(serializers.ModelSerializer):
    """
    Minimal Category Serializer - For listings
    """
    class Meta:
        model = Category
        fields = ['id', 'name', 'slug', 'image', 'icon']


class BrandSerializer(serializers.ModelSerializer):
    """
    Brand Serializer
    """
    product_count = serializers.SerializerMethodField()

    class Meta:
        model = Brand
        fields = [
            'id',
            'name',
            'slug',
            'logo',
            'description',
            'website',
            'is_active',
            'product_count',
        ]

    def get_product_count(self, obj):
        return obj.products.filter(is_active=True).count()


class BrandMiniSerializer(serializers.ModelSerializer):
    """
    Minimal Brand Serializer - For listings
    """
    class Meta:
        model = Brand
        fields = ['id', 'name', 'slug', 'logo']


class ProductImageSerializer(serializers.ModelSerializer):
    """
    Product Image Serializer
    """
    class Meta:
        model = ProductImage
        fields = [
            'id',
            'image',
            'alt_text',
            'is_primary',
            'display_order',
        ]


class ProductVariantSerializer(serializers.ModelSerializer):
    """
    Product Variant Serializer
    """
    effective_price = serializers.SerializerMethodField()
    in_stock = serializers.SerializerMethodField()

    class Meta:
        model = ProductVariant
        fields = [
            'id',
            'name',
            'sku',
            'color',
            'size',
            'price',
            'compare_price',
            'effective_price',
            'quantity',
            'image',
            'is_active',
            'in_stock',
        ]

    def get_effective_price(self, obj):
        return obj.get_price()

    def get_in_stock(self, obj):
        return obj.is_in_stock()


class InventorySerializer(serializers.ModelSerializer):
    """
    Inventory Serializer
    """
    available_quantity = serializers.SerializerMethodField()
    is_low_stock = serializers.SerializerMethodField()
    is_out_of_stock = serializers.SerializerMethodField()

    class Meta:
        model = Inventory
        fields = [
            'quantity',
            'reserved_quantity',
            'available_quantity',
            'low_stock_threshold',
            'is_low_stock',
            'is_out_of_stock',
            'last_restocked_at',
        ]

    def get_available_quantity(self, obj):
        return obj.available_quantity()

    def get_is_low_stock(self, obj):
        return obj.is_low_stock()

    def get_is_out_of_stock(self, obj):
        return obj.is_out_of_stock()


class ProductSpecificationSerializer(serializers.ModelSerializer):
    """
    Product Specification Serializer
    """
    class Meta:
        model = ProductSpecification
        fields = ['id', 'name', 'value', 'display_order']


class ProductListSerializer(serializers.ModelSerializer):
    """
    Product List Serializer - Lightweight for listings
    """
    category = CategoryMiniSerializer(read_only=True)
    brand = BrandMiniSerializer(read_only=True)
    primary_image = serializers.SerializerMethodField()
    discount_percentage = serializers.SerializerMethodField()
    in_stock = serializers.SerializerMethodField()
    rating = serializers.SerializerMethodField()
    review_count = serializers.SerializerMethodField()

    class Meta:
        model = Product
        fields = [
            'id',
            'name',
            'slug',
            'sku',
            'category',
            'brand',
            'price',
            'compare_price',
            'discount_percentage',
            'primary_image',
            'is_featured',
            'is_new_arrival',
            'is_on_sale',
            'is_hot_deal',
            'in_stock',
            'rating',
            'review_count',
            'created_at',
        ]

    def get_primary_image(self, obj):
        image = obj.get_primary_image()
        if image:
            return ProductImageSerializer(image).data
        return None

    def get_discount_percentage(self, obj):
        return obj.get_discount_percentage()

    def get_in_stock(self, obj):
        return obj.is_in_stock()

    def get_rating(self, obj):
        return obj.get_rating()

    def get_review_count(self, obj):
        return obj.get_review_count()


class ProductDetailSerializer(serializers.ModelSerializer):
    """
    Product Detail Serializer - Full details for single product page
    """
    category = CategorySerializer(read_only=True)
    brand = BrandSerializer(read_only=True)
    images = ProductImageSerializer(many=True, read_only=True)
    variants = ProductVariantSerializer(many=True, read_only=True)
    specifications = ProductSpecificationSerializer(many=True, read_only=True)
    inventory = InventorySerializer(read_only=True)
    discount_percentage = serializers.SerializerMethodField()
    in_stock = serializers.SerializerMethodField()
    stock_quantity = serializers.SerializerMethodField()
    rating = serializers.SerializerMethodField()
    review_count = serializers.SerializerMethodField()

    class Meta:
        model = Product
        fields = [
            'id',
            'name',
            'slug',
            'sku',
            'category',
            'brand',
            'short_description',
            'description',
            'price',
            'compare_price',
            'discount_percentage',
            'weight',
            'dimensions',
            'condition',
            'is_featured',
            'is_new_arrival',
            'is_on_sale',
            'is_hot_deal',
            'in_stock',
            'stock_quantity',
            'track_inventory',
            'meta_title',
            'meta_description',
            'meta_keywords',
            'view_count',
            'images',
            'variants',
            'specifications',
            'inventory',
            'rating',
            'review_count',
            'created_at',
            'updated_at',
        ]

    def get_discount_percentage(self, obj):
        return obj.get_discount_percentage()

    def get_in_stock(self, obj):
        return obj.is_in_stock()

    def get_stock_quantity(self, obj):
        return obj.get_stock_quantity()

    def get_rating(self, obj):
        return obj.get_rating()

    def get_review_count(self, obj):
        return obj.get_review_count()


class ProductCreateUpdateSerializer(serializers.ModelSerializer):
    """
    Product Create/Update Serializer - For admin operations
    """

    class Meta:
        model = Product
        fields = [
            'name',
            'slug',
            'sku',
            'category',
            'brand',
            'short_description',
            'description',
            'price',
            'compare_price',
            'cost_price',
            'weight',
            'dimensions',
            'condition',
            'is_featured',
            'is_new_arrival',
            'is_on_sale',
            'is_hot_deal',
            'is_active',
            'track_inventory',
            'meta_title',
            'meta_description',
            'meta_keywords',
        ]

    def validate_sku(self, value):
        """Ensure SKU is unique"""
        instance = self.instance
        if Product.objects.filter(sku=value).exclude(
            pk=instance.pk if instance else None
        ).exists():
            raise serializers.ValidationError(
                "A product with this SKU already exists."
            )
        return value

    def validate_price(self, value):
        """Ensure price is positive"""
        if value <= 0:
            raise serializers.ValidationError(
                "Price must be greater than zero."
            )
        return value

    def validate(self, attrs):
        """Validate compare_price vs price"""
        price = attrs.get('price', self.instance.price if self.instance else None)
        compare_price = attrs.get('compare_price')

        if compare_price and price and compare_price <= price:
            raise serializers.ValidationError({
                'compare_price': 'Compare price must be greater than regular price.'
            })
        return attrs