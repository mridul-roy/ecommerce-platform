# backend/apps/payments/models.py
"""
Payment Models - Complete Payment Processing System
Handles payments, transactions, and payment methods
"""

from django.db import models
from django.core.validators import MinValueValidator
from django.utils import timezone
from apps.users.models import User
from apps.orders.models import Order
import uuid


class PaymentGateway(models.Model):
    """
    Payment Gateway Configuration
    Store credentials and settings for different payment gateways
    """
    
    GATEWAY_CHOICES = [
        ('stripe', 'Stripe'),
        ('sslcommerz', 'SSLCommerz'),
        ('bkash', 'bKash'),
        ('nagad', 'Nagad'),
        ('rocket', 'Rocket'),
        ('manual', 'Manual Payment'),
    ]
    
    name = models.CharField(
        max_length=50,
        choices=GATEWAY_CHOICES,
        unique=True,
        help_text="Payment gateway name"
    )
    
    display_name = models.CharField(
        max_length=100,
        help_text="Display name to users"
    )
    
    description = models.TextField(
        blank=True,
        help_text="Description of this payment method"
    )
    
    is_active = models.BooleanField(
        default=True,
        help_text="Whether this gateway is available"
    )
    
    is_production = models.BooleanField(
        default=False,
        help_text="Whether using production credentials"
    )
    
    # Gateway credentials (encrypted in production)
    api_key = models.CharField(
        max_length=500,
        blank=True,
        help_text="API Key / Merchant ID"
    )
    
    api_secret = models.CharField(
        max_length=500,
        blank=True,
        help_text="API Secret / Password"
    )
    
    additional_config = models.JSONField(
        default=dict,
        blank=True,
        help_text="Additional configuration as JSON"
    )
    
    # Settings
    transaction_fee_percentage = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        default=0,
        validators=[MinValueValidator(0)],
        help_text="Transaction fee percentage"
    )
    
    transaction_fee_fixed = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=0,
        validators=[MinValueValidator(0)],
        help_text="Fixed transaction fee"
    )
    
    min_amount = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=0,
        validators=[MinValueValidator(0)],
        help_text="Minimum transaction amount"
    )
    
    max_amount = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        null=True,
        blank=True,
        help_text="Maximum transaction amount"
    )
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'payment_gateways'
        verbose_name = 'Payment Gateway'
        verbose_name_plural = 'Payment Gateways'
    
    def __str__(self):
        return self.display_name
    
    def calculate_fee(self, amount):
        """Calculate transaction fee"""
        fee = (amount * self.transaction_fee_percentage / 100) + self.transaction_fee_fixed
        return round(fee, 2)


class Payment(models.Model):
    """
    Payment Model
    Main payment record for an order
    """
    
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('processing', 'Processing'),
        ('completed', 'Completed'),
        ('failed', 'Failed'),
        ('cancelled', 'Cancelled'),
        ('refunded', 'Refunded'),
    ]
    
    # Identification
    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False,
        help_text="Unique payment ID"
    )
    
    payment_number = models.CharField(
        max_length=50,
        unique=True,
        db_index=True,
        help_text="Unique payment number"
    )
    
    order = models.OneToOneField(
        Order,
        on_delete=models.CASCADE,
        related_name='payment',
        help_text="Associated order"
    )
    
    user = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='payments',
        help_text="User who made payment"
    )
    
    # Gateway Information
    gateway = models.ForeignKey(
        PaymentGateway,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        help_text="Payment gateway used"
    )
    
    gateway_transaction_id = models.CharField(
        max_length=255,
        blank=True,
        db_index=True,
        help_text="Transaction ID from gateway"
    )
    
    # Amount Details
    amount = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        validators=[MinValueValidator(0)],
        help_text="Amount to be paid"
    )
    
    transaction_fee = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=0,
        validators=[MinValueValidator(0)],
        help_text="Transaction fee charged by gateway"
    )
    
    net_amount = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        validators=[MinValueValidator(0)],
        help_text="Net amount received (after fee)"
    )
    
    # Currency
    currency = models.CharField(
        max_length=3,
        default='BDT',
        help_text="Currency code"
    )
    
    # Status
    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='pending',
        db_index=True,
        help_text="Payment status"
    )
    
    # Additional Information
    description = models.TextField(
        blank=True,
        help_text="Payment description"
    )
    
    customer_email = models.EmailField(
        help_text="Customer email for payment"
    )
    
    customer_phone = models.CharField(
        max_length=20,
        blank=True,
        help_text="Customer phone number"
    )
    
    # Webhook/Response Data
    gateway_response = models.JSONField(
        default=dict,
        blank=True,
        help_text="Full response from gateway"
    )
    
    # Error Information
    error_message = models.TextField(
        blank=True,
        help_text="Error message if payment failed"
    )
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField(auto_now=True)
    completed_at = models.DateTimeField(
        null=True,
        blank=True,
        help_text="When payment was completed"
    )
    
    class Meta:
        db_table = 'payments'
        verbose_name = 'Payment'
        verbose_name_plural = 'Payments'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['payment_number']),
            models.Index(fields=['order']),
            models.Index(fields=['user', '-created_at']),
            models.Index(fields=['status', '-created_at']),
            models.Index(fields=['gateway_transaction_id']),
        ]
    
    def __str__(self):
        return f"Payment #{self.payment_number}"
    
    def save(self, *args, **kwargs):
        """Generate payment number if not set"""
        if not self.payment_number:
            self.payment_number = self.generate_payment_number()
        super().save(*args, **kwargs)
    
    @staticmethod
    def generate_payment_number():
        """Generate unique payment number"""
        import random
        import string
        from django.utils import timezone
        
        # Format: PAY-YYYYMMDD-XXXX (e.g., PAY-20240115-A3F9)
        date_part = timezone.now().strftime('%Y%m%d')
        random_part = ''.join(random.choices(string.ascii_uppercase + string.digits, k=4))
        payment_number = f"PAY-{date_part}-{random_part}"
        
        # Ensure uniqueness
        while Payment.objects.filter(payment_number=payment_number).exists():
            random_part = ''.join(random.choices(string.ascii_uppercase + string.digits, k=4))
            payment_number = f"PAY-{date_part}-{random_part}"
        
        return payment_number
    
    def mark_as_completed(self):
        """Mark payment as completed"""
        self.status = 'completed'
        self.completed_at = timezone.now()
        self.save()
        
        # Update order payment status
        self.order.mark_as_paid()
    
    def mark_as_failed(self, error_message=''):
        """Mark payment as failed"""
        self.status = 'failed'
        if error_message:
            self.error_message = error_message
        self.save()
    
    def refund(self, refund_amount=None):
        """Create a refund for this payment"""
        if refund_amount is None:
            refund_amount = self.amount
        
        refund = Refund.objects.create(
            payment=self,
            amount=refund_amount,
            reason='Full refund'
        )
        
        return refund


class Transaction(models.Model):
    """
    Transaction Model
    Detailed transaction record for payment tracking
    """
    
    TYPE_CHOICES = [
        ('charge', 'Charge'),
        ('refund', 'Refund'),
        ('adjustment', 'Adjustment'),
    ]
    
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('completed', 'Completed'),
        ('failed', 'Failed'),
    ]
    
    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False
    )
    
    payment = models.ForeignKey(
        Payment,
        on_delete=models.CASCADE,
        related_name='transactions',
        help_text="Associated payment"
    )
    
    transaction_type = models.CharField(
        max_length=20,
        choices=TYPE_CHOICES,
        default='charge',
        help_text="Type of transaction"
    )
    
    amount = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        validators=[MinValueValidator(0)],
        help_text="Transaction amount"
    )
    
    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='pending',
        help_text="Transaction status"
    )
    
    description = models.TextField(
        blank=True,
        help_text="Transaction description"
    )
    
    # Gateway Details
    gateway_transaction_id = models.CharField(
        max_length=255,
        blank=True,
        help_text="Gateway transaction ID"
    )
    
    gateway_response = models.JSONField(
        default=dict,
        blank=True,
        help_text="Gateway response"
    )
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    completed_at = models.DateTimeField(null=True, blank=True)
    
    class Meta:
        db_table = 'transactions'
        verbose_name = 'Transaction'
        verbose_name_plural = 'Transactions'
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.get_transaction_type_display()} - ৳{self.amount}"


class Refund(models.Model):
    """
    Refund Model
    Track refunds for payments
    """
    
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('processing', 'Processing'),
        ('completed', 'Completed'),
        ('failed', 'Failed'),
        ('rejected', 'Rejected'),
    ]
    
    REASON_CHOICES = [
        ('customer_request', 'Customer Request'),
        ('order_cancelled', 'Order Cancelled'),
        ('payment_error', 'Payment Error'),
        ('duplicate_charge', 'Duplicate Charge'),
        ('other', 'Other'),
    ]
    
    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False
    )
    
    refund_number = models.CharField(
        max_length=50,
        unique=True,
        db_index=True,
        help_text="Unique refund number"
    )
    
    payment = models.ForeignKey(
        Payment,
        on_delete=models.CASCADE,
        related_name='refunds',
        help_text="Associated payment"
    )
    
    order = models.ForeignKey(
        Order,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='refunds',
        help_text="Associated order"
    )
    
    amount = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        validators=[MinValueValidator(0)],
        help_text="Refund amount"
    )
    
    reason = models.CharField(
        max_length=50,
        choices=REASON_CHOICES,
        default='customer_request',
        help_text="Reason for refund"
    )
    
    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='pending',
        db_index=True,
        help_text="Refund status"
    )
    
    notes = models.TextField(
        blank=True,
        help_text="Additional notes about refund"
    )
    
    gateway_refund_id = models.CharField(
        max_length=255,
        blank=True,
        help_text="Refund ID from gateway"
    )
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    completed_at = models.DateTimeField(null=True, blank=True)
    
    class Meta:
        db_table = 'refunds'
        verbose_name = 'Refund'
        verbose_name_plural = 'Refunds'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['refund_number']),
            models.Index(fields=['payment']),
            models.Index(fields=['status', '-created_at']),
        ]
    
    def __str__(self):
        return f"Refund #{self.refund_number}"
    
    def save(self, *args, **kwargs):
        """Generate refund number if not set"""
        if not self.refund_number:
            self.refund_number = self.generate_refund_number()
        super().save(*args, **kwargs)
    
    @staticmethod
    def generate_refund_number():
        """Generate unique refund number"""
        import random
        import string
        from django.utils import timezone
        
        # Format: REF-YYYYMMDD-XXXX
        date_part = timezone.now().strftime('%Y%m%d')
        random_part = ''.join(random.choices(string.ascii_uppercase + string.digits, k=4))
        refund_number = f"REF-{date_part}-{random_part}"
        
        # Ensure uniqueness
        while Refund.objects.filter(refund_number=refund_number).exists():
            random_part = ''.join(random.choices(string.ascii_uppercase + string.digits, k=4))
            refund_number = f"REF-{date_part}-{random_part}"
        
        return refund_number
    
    def mark_as_completed(self):
        """Mark refund as completed"""
        self.status = 'completed'
        self.completed_at = timezone.now()
        self.save()
        
        # Update payment status
        self.payment.status = 'refunded'
        self.payment.save()
        
        # Update order status
        if self.order:
            self.order.status = 'refunded'
            self.order.save()


class PaymentMethod(models.Model):
    """
    Payment Method Model
    Saved payment methods for users (for recurring payments)
    """
    
    METHOD_TYPE_CHOICES = [
        ('card', 'Credit/Debit Card'),
        ('mobile_wallet', 'Mobile Wallet'),
        ('bank_account', 'Bank Account'),
    ]
    
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='payment_methods',
        help_text="User who saved this method"
    )
    
    gateway = models.ForeignKey(
        PaymentGateway,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        help_text="Payment gateway"
    )
    
    method_type = models.CharField(
        max_length=20,
        choices=METHOD_TYPE_CHOICES,
        help_text="Type of payment method"
    )
    
    # Card Details (encrypted)
    card_last_four = models.CharField(
        max_length=4,
        blank=True,
        help_text="Last 4 digits of card"
    )
    
    card_brand = models.CharField(
        max_length=20,
        blank=True,
        help_text="Card brand (Visa, Mastercard, etc.)"
    )
    
    card_expiry = models.CharField(
        max_length=10,
        blank=True,
        help_text="Card expiry date"
    )
    
    # Mobile Wallet Details
    wallet_identifier = models.CharField(
        max_length=255,
        blank=True,
        help_text="Wallet ID/Phone number"
    )
    
    # Gateway Token
    gateway_token = models.CharField(
        max_length=500,
        help_text="Token from gateway for recurring payments"
    )
    
    # Settings
    is_default = models.BooleanField(
        default=False,
        help_text="Use as default payment method"
    )
    
    is_active = models.BooleanField(
        default=True,
        help_text="Whether this method is active"
    )
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'payment_methods'
        verbose_name = 'Payment Method'
        verbose_name_plural = 'Payment Methods'
        ordering = ['-is_default', '-created_at']
    
    def __str__(self):
        if self.card_last_four:
            return f"{self.card_brand} •••• {self.card_last_four}"
        return f"{self.get_method_type_display()}"
    
    def save(self, *args, **kwargs):
        """Ensure only one default method per user"""
        if self.is_default:
            PaymentMethod.objects.filter(
                user=self.user,
                is_default=True
            ).exclude(pk=self.pk).update(is_default=False)
        super().save(*args, **kwargs)