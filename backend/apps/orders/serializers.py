# backend/apps/orders/serializers.py
"""
Order Serializers
Handles data validation and transformation for Order API
"""

from rest_framework import serializers
from apps.users.serializers import AddressSerializer
from apps.products.serializers import ProductListSerializer
from .models import Order, OrderItem, OrderStatusHistory, OrderNote


class OrderItemSerializer(serializers.ModelSerializer):
    """
    Order Item Serializer
    """
    class Meta:
        model = OrderItem
        fields = [
            'id',
            'product',
            'variant',
            'product_name',
            'product_sku',
            'variant_name',
            'quantity',
            'unit_price',
            'total_price',
        ]
        read_only_fields = ['id', 'total_price']


class OrderStatusHistorySerializer(serializers.ModelSerializer):
    """
    Order Status History Serializer
    """
    status_display = serializers.SerializerMethodField()

    class Meta:
        model = OrderStatusHistory
        fields = [
            'id',
            'status',
            'status_display',
            'notes',
            'created_at',
        ]

    def get_status_display(self, obj):
        return obj.get_status_display()


class OrderListSerializer(serializers.ModelSerializer):
    """
    Order List Serializer - Lightweight for listings
    """
    status_display = serializers.SerializerMethodField()
    payment_status_display = serializers.SerializerMethodField()
    payment_method_display = serializers.SerializerMethodField()
    total_items = serializers.SerializerMethodField()
    customer_name = serializers.SerializerMethodField()

    class Meta:
        model = Order
        fields = [
            'id',
            'order_number',
            'status',
            'status_display',
            'payment_status',
            'payment_status_display',
            'payment_method',
            'payment_method_display',
            'subtotal',
            'shipping_cost',
            'tax_amount',
            'discount_amount',
            'total',
            'total_items',
            'customer_name',
            'created_at',
            'updated_at',
        ]

    def get_status_display(self, obj):
        return obj.get_status_display()

    def get_payment_status_display(self, obj):
        return obj.get_payment_status_display()

    def get_payment_method_display(self, obj):
        return obj.get_payment_method_display()

    def get_total_items(self, obj):
        return obj.get_total_items()

    def get_customer_name(self, obj):
        return obj.get_customer_name()


class OrderDetailSerializer(serializers.ModelSerializer):
    """
    Order Detail Serializer - Full order details
    """
    items = OrderItemSerializer(many=True, read_only=True)
    status_history = OrderStatusHistorySerializer(many=True, read_only=True)
    status_display = serializers.SerializerMethodField()
    payment_status_display = serializers.SerializerMethodField()
    payment_method_display = serializers.SerializerMethodField()
    total_items = serializers.SerializerMethodField()
    customer_name = serializers.SerializerMethodField()
    customer_email = serializers.SerializerMethodField()
    can_cancel = serializers.SerializerMethodField()

    class Meta:
        model = Order
        fields = [
            'id',
            'order_number',
            'uuid',
            'status',
            'status_display',
            'payment_status',
            'payment_status_display',
            'payment_method',
            'payment_method_display',
            # Customer
            'customer_name',
            'customer_email',
            # Shipping
            'shipping_full_name',
            'shipping_phone',
            'shipping_address_line1',
            'shipping_address_line2',
            'shipping_city',
            'shipping_state',
            'shipping_postal_code',
            'shipping_country',
            # Billing
            'billing_same_as_shipping',
            'billing_full_name',
            'billing_address_line1',
            'billing_city',
            'billing_country',
            # Amounts
            'subtotal',
            'shipping_cost',
            'tax_amount',
            'discount_amount',
            'coupon_code',
            'total',
            'total_items',
            # Tracking
            'tracking_number',
            'tracking_url',
            # Notes
            'customer_notes',
            # Timestamps
            'created_at',
            'updated_at',
            'confirmed_at',
            'shipped_at',
            'delivered_at',
            'cancelled_at',
            # Related
            'items',
            'status_history',
            'can_cancel',
        ]

    def get_status_display(self, obj):
        return obj.get_status_display()

    def get_payment_status_display(self, obj):
        return obj.get_payment_status_display()

    def get_payment_method_display(self, obj):
        return obj.get_payment_method_display()

    def get_total_items(self, obj):
        return obj.get_total_items()

    def get_customer_name(self, obj):
        return obj.get_customer_name()

    def get_customer_email(self, obj):
        return obj.get_customer_email()

    def get_can_cancel(self, obj):
        return obj.can_be_cancelled()


class CreateOrderSerializer(serializers.Serializer):
    """
    Create Order Serializer
    Validates checkout data and creates order from cart
    """

    # Shipping address
    shipping_address_id = serializers.IntegerField(
        required=False,
        help_text="Use existing address ID"
    )

    # Or provide new address
    shipping_full_name = serializers.CharField(required=False)
    shipping_phone = serializers.CharField(required=False)
    shipping_address_line1 = serializers.CharField(required=False)
    shipping_address_line2 = serializers.CharField(required=False, allow_blank=True)
    shipping_city = serializers.CharField(required=False)
    shipping_state = serializers.CharField(required=False, allow_blank=True)
    shipping_postal_code = serializers.CharField(required=False)
    shipping_country = serializers.CharField(required=False, default='Bangladesh')

    # Billing
    billing_same_as_shipping = serializers.BooleanField(default=True)
    billing_full_name = serializers.CharField(required=False, allow_blank=True)
    billing_phone = serializers.CharField(required=False, allow_blank=True)
    billing_address_line1 = serializers.CharField(required=False, allow_blank=True)
    billing_city = serializers.CharField(required=False, allow_blank=True)
    billing_country = serializers.CharField(required=False, allow_blank=True)

    # Payment
    payment_method = serializers.ChoiceField(
        choices=Order.PAYMENT_METHOD_CHOICES,
        default='cod'
    )

    # Optional
    coupon_code = serializers.CharField(required=False, allow_blank=True)
    customer_notes = serializers.CharField(required=False, allow_blank=True)

    def validate(self, attrs):
        """Validate shipping address is provided"""
        has_address_id = attrs.get('shipping_address_id')
        has_address_fields = attrs.get('shipping_full_name') and attrs.get('shipping_address_line1')

        if not has_address_id and not has_address_fields:
            raise serializers.ValidationError({
                'shipping': 'Please provide a shipping address.'
            })

        return attrs

    def create_order(self, user, cart):
        """Create order from cart"""
        from apps.users.models import Address

        # Get shipping address
        address_id = self.validated_data.get('shipping_address_id')
        shipping_address = None

        if address_id:
            try:
                shipping_address = Address.objects.get(
                    pk=address_id,
                    user=user
                )
                shipping_data = {
                    'shipping_full_name': shipping_address.full_name,
                    'shipping_phone': shipping_address.phone_number,
                    'shipping_address_line1': shipping_address.address_line1,
                    'shipping_address_line2': shipping_address.address_line2,
                    'shipping_city': shipping_address.city,
                    'shipping_state': shipping_address.state_province,
                    'shipping_postal_code': shipping_address.postal_code,
                    'shipping_country': shipping_address.country,
                }
            except Address.DoesNotExist:
                raise serializers.ValidationError('Address not found.')
        else:
            shipping_data = {
                'shipping_full_name': self.validated_data.get('shipping_full_name', ''),
                'shipping_phone': self.validated_data.get('shipping_phone', ''),
                'shipping_address_line1': self.validated_data.get('shipping_address_line1', ''),
                'shipping_address_line2': self.validated_data.get('shipping_address_line2', ''),
                'shipping_city': self.validated_data.get('shipping_city', ''),
                'shipping_state': self.validated_data.get('shipping_state', ''),
                'shipping_postal_code': self.validated_data.get('shipping_postal_code', ''),
                'shipping_country': self.validated_data.get('shipping_country', 'Bangladesh'),
            }

        # Calculate totals
        subtotal = cart.get_subtotal()
        shipping_cost = self._calculate_shipping(subtotal)
        tax_amount = self._calculate_tax(subtotal)
        discount_amount = self._apply_coupon(
            self.validated_data.get('coupon_code', ''),
            subtotal
        )
        total = subtotal + shipping_cost + tax_amount - discount_amount

        # Create order
        order = Order.objects.create(
            user=user,
            shipping_address=shipping_address,
            **shipping_data,
            billing_same_as_shipping=self.validated_data.get('billing_same_as_shipping', True),
            billing_full_name=self.validated_data.get('billing_full_name', ''),
            billing_address_line1=self.validated_data.get('billing_address_line1', ''),
            billing_city=self.validated_data.get('billing_city', ''),
            billing_country=self.validated_data.get('billing_country', ''),
            payment_method=self.validated_data.get('payment_method', 'cod'),
            coupon_code=self.validated_data.get('coupon_code', ''),
            customer_notes=self.validated_data.get('customer_notes', ''),
            subtotal=subtotal,
            shipping_cost=shipping_cost,
            tax_amount=tax_amount,
            discount_amount=discount_amount,
            total=total,
        )

        # Create order items from cart
        for cart_item in cart.items.all():
            OrderItem.objects.create(
                order=order,
                product=cart_item.product,
                variant=cart_item.variant,
                product_name=cart_item.product.name,
                product_sku=cart_item.product.sku,
                variant_name=cart_item.variant.name if cart_item.variant else '',
                quantity=cart_item.quantity,
                unit_price=cart_item.get_unit_price(),
                total_price=cart_item.get_total_price(),
            )

            # Deduct from inventory
            if cart_item.product.track_inventory:
                inventory = cart_item.product.inventory
                inventory.quantity -= cart_item.quantity
                inventory.reserved_quantity += cart_item.quantity
                inventory.save()

        # Clear the cart
        cart.clear()

        # Add initial status history
        OrderStatusHistory.objects.create(
            order=order,
            status='pending',
            notes='Order placed successfully'
        )

        return order

    def _calculate_shipping(self, subtotal):
        """Calculate shipping cost"""
        # Free shipping over 2000 BDT
        if subtotal >= 2000:
            return 0
        return 60  # Flat rate 60 BDT

    def _calculate_tax(self, subtotal):
        """Calculate tax (currently 0%)"""
        return 0

    def _apply_coupon(self, coupon_code, subtotal):
        """Apply coupon discount"""
        # TODO: Implement coupon system
        return 0