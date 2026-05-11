# backend/apps/cart/serializers.py
"""
Cart Serializers
Handles data validation and transformation for Cart API
"""

from rest_framework import serializers
from apps.products.serializers import ProductListSerializer, ProductVariantSerializer
from .models import Cart, CartItem, Wishlist, SavedForLater


class CartItemSerializer(serializers.ModelSerializer):
    """
    Cart Item Serializer
    """
    product = ProductListSerializer(read_only=True)
    variant = ProductVariantSerializer(read_only=True)
    total_price = serializers.SerializerMethodField()
    is_available = serializers.SerializerMethodField()
    available_quantity = serializers.SerializerMethodField()

    class Meta:
        model = CartItem
        fields = [
            'id',
            'product',
            'variant',
            'quantity',
            'price_at_addition',
            'total_price',
            'is_available',
            'available_quantity',
            'added_at',
        ]
        read_only_fields = ['id', 'price_at_addition', 'added_at']

    def get_total_price(self, obj):
        return obj.get_total_price()

    def get_is_available(self, obj):
        return obj.is_available()

    def get_available_quantity(self, obj):
        return obj.get_available_quantity()


class CartSerializer(serializers.ModelSerializer):
    """
    Cart Serializer - Full cart with items
    """
    items = CartItemSerializer(many=True, read_only=True)
    total_items = serializers.SerializerMethodField()
    subtotal = serializers.SerializerMethodField()
    total = serializers.SerializerMethodField()

    class Meta:
        model = Cart
        fields = [
            'id',
            'items',
            'total_items',
            'subtotal',
            'total',
            'updated_at',
        ]

    def get_total_items(self, obj):
        return obj.get_total_items()

    def get_subtotal(self, obj):
        return obj.get_subtotal()

    def get_total(self, obj):
        return obj.get_total()


class AddToCartSerializer(serializers.Serializer):
    """
    Add to Cart Serializer
    Validates data when adding item to cart
    """
    product_id = serializers.IntegerField(required=True)
    variant_id = serializers.IntegerField(required=False, allow_null=True)
    quantity = serializers.IntegerField(required=True, min_value=1, max_value=100)

    def validate(self, attrs):
        from apps.products.models import Product, ProductVariant

        # Validate product exists and is active
        try:
            product = Product.objects.get(
                pk=attrs['product_id'],
                is_active=True
            )
            attrs['product'] = product
        except Product.DoesNotExist:
            raise serializers.ValidationError({
                'product_id': 'Product not found or unavailable.'
            })

        # Validate variant if provided
        if attrs.get('variant_id'):
            try:
                variant = ProductVariant.objects.get(
                    pk=attrs['variant_id'],
                    product=product,
                    is_active=True
                )
                attrs['variant'] = variant
            except ProductVariant.DoesNotExist:
                raise serializers.ValidationError({
                    'variant_id': 'Variant not found or unavailable.'
                })
        else:
            attrs['variant'] = None

        # Check stock
        if product.track_inventory:
            available = product.get_stock_quantity()
            if available < attrs['quantity']:
                raise serializers.ValidationError({
                    'quantity': f'Only {available} items available in stock.'
                })

        return attrs


class UpdateCartItemSerializer(serializers.Serializer):
    """
    Update Cart Item Serializer
    Validates quantity update
    """
    quantity = serializers.IntegerField(required=True, min_value=1, max_value=100)

    def validate_quantity(self, value):
        """Validate quantity against stock"""
        cart_item = self.context.get('cart_item')
        if cart_item:
            max_qty = cart_item.get_available_quantity()
            if value > max_qty:
                raise serializers.ValidationError(
                    f'Only {max_qty} items available in stock.'
                )
        return value


class WishlistSerializer(serializers.ModelSerializer):
    """
    Wishlist Serializer
    """
    product = ProductListSerializer(read_only=True)
    variant = ProductVariantSerializer(read_only=True)
    current_price = serializers.SerializerMethodField()
    in_stock = serializers.SerializerMethodField()

    class Meta:
        model = Wishlist
        fields = [
            'id',
            'product',
            'variant',
            'notes',
            'current_price',
            'in_stock',
            'added_at',
        ]
        read_only_fields = ['id', 'added_at']

    def get_current_price(self, obj):
        return obj.get_current_price()

    def get_in_stock(self, obj):
        return obj.is_in_stock()


class AddToWishlistSerializer(serializers.Serializer):
    """
    Add to Wishlist Serializer
    """
    product_id = serializers.IntegerField(required=True)
    variant_id = serializers.IntegerField(required=False, allow_null=True)
    notes = serializers.CharField(required=False, allow_blank=True)

    def validate(self, attrs):
        from apps.products.models import Product, ProductVariant

        # Validate product
        try:
            product = Product.objects.get(
                pk=attrs['product_id'],
                is_active=True
            )
            attrs['product'] = product
        except Product.DoesNotExist:
            raise serializers.ValidationError({
                'product_id': 'Product not found.'
            })

        # Validate variant if provided
        if attrs.get('variant_id'):
            try:
                variant = ProductVariant.objects.get(
                    pk=attrs['variant_id'],
                    product=product
                )
                attrs['variant'] = variant
            except ProductVariant.DoesNotExist:
                raise serializers.ValidationError({
                    'variant_id': 'Variant not found.'
                })
        else:
            attrs['variant'] = None

        return attrs


class SavedForLaterSerializer(serializers.ModelSerializer):
    """
    Saved For Later Serializer
    """
    product = ProductListSerializer(read_only=True)
    variant = ProductVariantSerializer(read_only=True)

    class Meta:
        model = SavedForLater
        fields = [
            'id',
            'product',
            'variant',
            'quantity',
            'saved_at',
        ]
        read_only_fields = ['id', 'saved_at']