# backend/apps/payments/serializers.py
"""
Payment Serializers
Handles data validation and transformation for Payment API
"""

from rest_framework import serializers
from .models import PaymentGateway, Payment, Transaction, Refund, PaymentMethod


class PaymentGatewaySerializer(serializers.ModelSerializer):
    """
    Payment Gateway Serializer - Public info only
    """
    class Meta:
        model = PaymentGateway
        fields = [
            'id',
            'name',
            'display_name',
            'description',
            'transaction_fee_percentage',
            'transaction_fee_fixed',
            'min_amount',
            'max_amount',
        ]


class TransactionSerializer(serializers.ModelSerializer):
    """
    Transaction Serializer
    """
    transaction_type_display = serializers.SerializerMethodField()
    status_display = serializers.SerializerMethodField()

    class Meta:
        model = Transaction
        fields = [
            'id',
            'transaction_type',
            'transaction_type_display',
            'amount',
            'status',
            'status_display',
            'description',
            'gateway_transaction_id',
            'created_at',
            'completed_at',
        ]

    def get_transaction_type_display(self, obj):
        return obj.get_transaction_type_display()

    def get_status_display(self, obj):
        return obj.get_status_display()


class RefundSerializer(serializers.ModelSerializer):
    """
    Refund Serializer
    """
    status_display = serializers.SerializerMethodField()
    reason_display = serializers.SerializerMethodField()

    class Meta:
        model = Refund
        fields = [
            'id',
            'refund_number',
            'amount',
            'reason',
            'reason_display',
            'status',
            'status_display',
            'notes',
            'created_at',
            'completed_at',
        ]

    def get_status_display(self, obj):
        return obj.get_status_display()

    def get_reason_display(self, obj):
        return obj.get_reason_display()


class PaymentSerializer(serializers.ModelSerializer):
    """
    Payment Serializer - Full payment details
    """
    gateway = PaymentGatewaySerializer(read_only=True)
    transactions = TransactionSerializer(many=True, read_only=True)
    refunds = RefundSerializer(many=True, read_only=True)
    status_display = serializers.SerializerMethodField()

    class Meta:
        model = Payment
        fields = [
            'id',
            'payment_number',
            'order',
            'gateway',
            'gateway_transaction_id',
            'amount',
            'transaction_fee',
            'net_amount',
            'currency',
            'status',
            'status_display',
            'description',
            'customer_email',
            'customer_phone',
            'error_message',
            'created_at',
            'completed_at',
            'transactions',
            'refunds',
        ]

    def get_status_display(self, obj):
        return obj.get_status_display()


class PaymentListSerializer(serializers.ModelSerializer):
    """
    Payment List Serializer - Lightweight
    """
    status_display = serializers.SerializerMethodField()
    gateway_name = serializers.SerializerMethodField()

    class Meta:
        model = Payment
        fields = [
            'id',
            'payment_number',
            'order',
            'gateway_name',
            'amount',
            'currency',
            'status',
            'status_display',
            'created_at',
        ]

    def get_status_display(self, obj):
        return obj.get_status_display()

    def get_gateway_name(self, obj):
        return obj.gateway.display_name if obj.gateway else None


class InitiatePaymentSerializer(serializers.Serializer):
    """
    Initiate Payment Serializer
    Validates payment initiation request
    """
    order_number = serializers.CharField(required=True)
    gateway_name = serializers.ChoiceField(
        choices=[
            ('stripe', 'Stripe'),
            ('sslcommerz', 'SSLCommerz'),
            ('bkash', 'bKash'),
            ('nagad', 'Nagad'),
            ('cod', 'Cash on Delivery'),
        ],
        required=True
    )
    customer_phone = serializers.CharField(required=False, allow_blank=True)

    def validate(self, attrs):
        from apps.orders.models import Order

        # Validate order exists
        try:
            order = Order.objects.get(
                order_number=attrs['order_number'],
                user=self.context['request'].user
            )
            attrs['order'] = order
        except Order.DoesNotExist:
            raise serializers.ValidationError({
                'order_number': 'Order not found.'
            })

        # Check order is not already paid
        if order.payment_status == 'paid':
            raise serializers.ValidationError({
                'order_number': 'This order is already paid.'
            })

        # Check order is not cancelled
        if order.status == 'cancelled':
            raise serializers.ValidationError({
                'order_number': 'Cannot pay for a cancelled order.'
            })

        return attrs


class RefundRequestSerializer(serializers.Serializer):
    """
    Refund Request Serializer
    """
    payment_number = serializers.CharField(required=True)
    amount = serializers.DecimalField(
        max_digits=10,
        decimal_places=2,
        required=False
    )
    reason = serializers.ChoiceField(
        choices=Refund.REASON_CHOICES,
        default='customer_request'
    )
    notes = serializers.CharField(
        required=False,
        allow_blank=True
    )

    def validate(self, attrs):
        user = self.context['request'].user

        # Validate payment
        try:
            payment = Payment.objects.get(
                payment_number=attrs['payment_number'],
                user=user,
                status='completed'
            )
            attrs['payment'] = payment
        except Payment.DoesNotExist:
            raise serializers.ValidationError({
                'payment_number': 'Payment not found or not eligible for refund.'
            })

        # Validate refund amount
        refund_amount = attrs.get('amount', payment.amount)
        if refund_amount > payment.amount:
            raise serializers.ValidationError({
                'amount': f'Refund amount cannot exceed payment amount of {payment.amount}.'
            })

        attrs['amount'] = refund_amount
        return attrs


class PaymentMethodSerializer(serializers.ModelSerializer):
    """
    Saved Payment Method Serializer
    """
    method_type_display = serializers.SerializerMethodField()
    display_name = serializers.SerializerMethodField()

    class Meta:
        model = PaymentMethod
        fields = [
            'id',
            'method_type',
            'method_type_display',
            'display_name',
            'card_last_four',
            'card_brand',
            'card_expiry',
            'wallet_identifier',
            'is_default',
            'is_active',
            'created_at',
        ]
        read_only_fields = ['id', 'created_at']

    def get_method_type_display(self, obj):
        return obj.get_method_type_display()

    def get_display_name(self, obj):
        return str(obj)