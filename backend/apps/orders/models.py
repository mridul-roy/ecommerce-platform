# backend/apps/orders/models.py
"""
Order Models - Complete Order Management System
Handles orders, order items, and order tracking
"""

from django.db import models
from django.core.validators import MinValueValidator
from django.utils import timezone
from apps.users.models import User, Address
from apps.products.models import Product, ProductVariant
import uuid


class Order(models.Model):
    """
    Order Model
    Main order information
    """
    
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('confirmed', 'Confirmed'),
        ('processing', 'Processing'),
        ('shipped', 'Shipped'),
        ('delivered', 'Delivered'),
        ('cancelled', 'Cancelled'),
        ('refunded', 'Refunded'),
    ]
    
    PAYMENT_STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('paid', 'Paid'),
        ('failed', 'Failed'),
        ('refunded', 'Refunded'),
    ]
    
    PAYMENT_METHOD_CHOICES = [
        ('cod', 'Cash on Delivery'),
        ('card', 'Credit/Debit Card'),
        ('bkash', 'bKash'),
        ('nagad', 'Nagad'),
        ('rocket', 'Rocket'),
        ('bank_transfer', 'Bank Transfer'),
    ]
    
    # Order Identification
    order_number = models.CharField(
        max_length=50,
        unique=True,
        db_index=True,
        help_text="Unique order number"
    )
    
    uuid = models.UUIDField(
        default=uuid.uuid4,
        editable=False,
        unique=True,
        help_text="Unique identifier for tracking"
    )
    
    # Customer Information
    user = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='orders',
        help_text="Customer who placed the order"
    )
    
    # Guest Order Information (if user is null)
    guest_email = models.EmailField(
        blank=True,
        help_text="Email for guest orders"
    )
    
    guest_name = models.CharField(
        max_length=200,
        blank=True,
        help_text="Name for guest orders"
    )
    
    guest_phone = models.CharField(
        max_length=20,
        blank=True,
        help_text="Phone for guest orders"
    )
    
    # Shipping Address (snapshot at time of order)
    shipping_address = models.ForeignKey(
        Address,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='shipping_orders',
        help_text="Shipping address"
    )
    
    # Address Snapshot (in case address is deleted)
    shipping_full_name = models.CharField(max_length=200)
    shipping_phone = models.CharField(max_length=20)
    shipping_address_line1 = models.CharField(max_length=255)
    shipping_address_line2 = models.CharField(max_length=255, blank=True)
    shipping_city = models.CharField(max_length=100)
    shipping_state = models.CharField(max_length=100, blank=True)
    shipping_postal_code = models.CharField(max_length=20)
    shipping_country = models.CharField(max_length=100, default='Bangladesh')
    
    # Billing Address (can be same as shipping)
    billing_same_as_shipping = models.BooleanField(default=True)
    billing_full_name = models.CharField(max_length=200, blank=True)
    billing_phone = models.CharField(max_length=20, blank=True)
    billing_address_line1 = models.CharField(max_length=255, blank=True)
    billing_address_line2 = models.CharField(max_length=255, blank=True)
    billing_city = models.CharField(max_length=100, blank=True)
    billing_state = models.CharField(max_length=100, blank=True)
    billing_postal_code = models.CharField(max_length=20, blank=True)
    billing_country = models.CharField(max_length=100, blank=True)
    
    # Order Amounts
    subtotal = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        validators=[MinValueValidator(0)],
        help_text="Subtotal before tax and shipping"
    )
    
    shipping_cost = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=0,
        validators=[MinValueValidator(0)],
        help_text="Shipping cost"
    )
    
    tax_amount = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=0,
        validators=[MinValueValidator(0)],
        help_text="Tax amount"
    )
    
    discount_amount = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=0,
        validators=[MinValueValidator(0)],
        help_text="Discount applied"
    )
    
    total = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        validators=[MinValueValidator(0)],
        help_text="Final total amount"
    )
    
    # Discount/Coupon
    coupon_code = models.CharField(
        max_length=50,
        blank=True,
        help_text="Coupon code used"
    )
    
    # Payment Information
    payment_method = models.CharField(
        max_length=20,
        choices=PAYMENT_METHOD_CHOICES,
        default='cod',
        help_text="Payment method"
    )
    
    payment_status = models.CharField(
        max_length=20,
        choices=PAYMENT_STATUS_CHOICES,
        default='pending',
        help_text="Payment status"
    )
    
    # Order Status
    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='pending',
        db_index=True,
        help_text="Order status"
    )
    
    # Notes
    customer_notes = models.TextField(
        max_length=1000,
        blank=True,
        help_text="Notes from customer"
    )
    
    admin_notes = models.TextField(
        max_length=1000,
        blank=True,
        help_text="Internal notes (not visible to customer)"
    )
    
    # Tracking
    tracking_number = models.CharField(
        max_length=100,
        blank=True,
        help_text="Shipping tracking number"
    )
    
    tracking_url = models.URLField(
        blank=True,
        help_text="Tracking URL"
    )
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField(auto_now=True)
    confirmed_at = models.DateTimeField(null=True, blank=True)
    shipped_at = models.DateTimeField(null=True, blank=True)
    delivered_at = models.DateTimeField(null=True, blank=True)
    cancelled_at = models.DateTimeField(null=True, blank=True)
    
    class Meta:
        db_table = 'orders'
        verbose_name = 'Order'
        verbose_name_plural = 'Orders'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['order_number']),
            models.Index(fields=['user', '-created_at']),
            models.Index(fields=['status', '-created_at']),
            models.Index(fields=['payment_status']),
            models.Index(fields=['-created_at']),
        ]
    
    # def __str__(self):
    #     return f"Order #{self.order_number}"
    
    # backend/apps/orders/models.py

# In backend/apps/orders/models.py
def __str__(self):
    return f"Order #{self.order_number}" if self.order_number else "New Order (Draft)"
    
    
    def save(self, *args, **kwargs):
        """Generate order number if not set"""
        if not self.order_number:
            self.order_number = self.generate_order_number()
        super().save(*args, **kwargs)
    
    @staticmethod
    def generate_order_number():
        """Generate unique order number"""
        import random
        import string
        from django.utils import timezone
        
        # Format: ORD-YYYYMMDD-XXXX (e.g., ORD-20240115-A3F9)
        date_part = timezone.now().strftime('%Y%m%d')
        random_part = ''.join(random.choices(string.ascii_uppercase + string.digits, k=4))
        order_number = f"ORD-{date_part}-{random_part}"
        
        # Ensure uniqueness
        while Order.objects.filter(order_number=order_number).exists():
            random_part = ''.join(random.choices(string.ascii_uppercase + string.digits, k=4))
            order_number = f"ORD-{date_part}-{random_part}"
        
        return order_number
    
    def get_customer_email(self):
        """Get customer email (user or guest)"""
        if self.user:
            return self.user.email
        return self.guest_email
    
    def get_customer_name(self):
        """Get customer name (user or guest)"""
        if self.user:
            return self.user.get_full_name()
        return self.guest_name
    
    def get_total_items(self):
        """Get total number of items"""
        return self.items.aggregate(
            total=models.Sum('quantity')
        )['total'] or 0
    
    def calculate_totals(self):
        """Recalculate order totals"""
        # Calculate subtotal from items
        self.subtotal = sum(item.get_total_price() for item in self.items.all())
        
        # Calculate total
        self.total = self.subtotal + self.shipping_cost + self.tax_amount - self.discount_amount
        
        self.save(update_fields=['subtotal', 'total'])
    
    def can_be_cancelled(self):
        """Check if order can be cancelled"""
        return self.status in ['pending', 'confirmed']
    
    def cancel(self, reason=''):
        """Cancel the order"""
        if not self.can_be_cancelled():
            raise ValueError(f"Cannot cancel order with status '{self.status}'")
        
        self.status = 'cancelled'
        self.cancelled_at = timezone.now()
        self.save()
        
        # Create status history
        OrderStatusHistory.objects.create(
            order=self,
            status='cancelled',
            notes=f"Order cancelled. Reason: {reason}" if reason else "Order cancelled"
        )
        
        # Restore inventory
        for item in self.items.all():
            if item.product.track_inventory and hasattr(item.product, 'inventory'):
                inventory = item.product.inventory
                inventory.quantity += item.quantity
                inventory.reserved_quantity = max(0, inventory.reserved_quantity - item.quantity)
                inventory.save()
    
    def mark_as_paid(self):
        """Mark order as paid"""
        self.payment_status = 'paid'
        self.save()
    
    def mark_as_confirmed(self):
        """Mark order as confirmed"""
        self.status = 'confirmed'
        self.confirmed_at = timezone.now()
        self.save()
        
        OrderStatusHistory.objects.create(
            order=self,
            status='confirmed',
            notes='Order confirmed'
        )
    
    def mark_as_shipped(self, tracking_number='', tracking_url=''):
        """Mark order as shipped"""
        self.status = 'shipped'
        self.shipped_at = timezone.now()
        
        if tracking_number:
            self.tracking_number = tracking_number
        if tracking_url:
            self.tracking_url = tracking_url
        
        self.save()
        
        OrderStatusHistory.objects.create(
            order=self,
            status='shipped',
            notes=f'Order shipped. Tracking: {tracking_number}' if tracking_number else 'Order shipped'
        )
    
    def mark_as_delivered(self):
        """Mark order as delivered"""
        self.status = 'delivered'
        self.delivered_at = timezone.now()
        self.save()
        
        OrderStatusHistory.objects.create(
            order=self,
            status='delivered',
            notes='Order delivered'
        )


class OrderItem(models.Model):
    """
    Order Item Model
    Products in an order
    """
    
    order = models.ForeignKey(
        Order,
        on_delete=models.CASCADE,
        related_name='items',
        help_text="Order this item belongs to"
    )
    
    product = models.ForeignKey(
        Product,
        on_delete=models.SET_NULL,
        null=True,
        related_name='order_items',
        help_text="Product ordered"
    )
    
    variant = models.ForeignKey(
        ProductVariant,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='order_items',
        help_text="Product variant (if applicable)"
    )
    
    # Product snapshot (in case product is deleted or changed)
    product_name = models.CharField(max_length=255)
    product_sku = models.CharField(max_length=100)
    variant_name = models.CharField(max_length=100, blank=True)
    
    quantity = models.PositiveIntegerField(
        validators=[MinValueValidator(1)],
        help_text="Quantity ordered"
    )
    
    # Price at time of order
    unit_price = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        validators=[MinValueValidator(0)],
        help_text="Price per unit at time of order"
    )
    
    total_price = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        validators=[MinValueValidator(0)],
        help_text="Total price for this item"
    )
    
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'order_items'
        verbose_name = 'Order Item'
        verbose_name_plural = 'Order Items'
        ordering = ['id']
        indexes = [
            models.Index(fields=['order']),
            models.Index(fields=['product']),
        ]
    
    # def __str__(self):
    #     variant_info = f" ({self.variant_name})" if self.variant_name else ""
    #     return f"{self.product_name}{variant_info} x {self.quantity}"
    
    
    def __str__(self):
        variant_info = f" ({self.variant_name})" if self.variant_name else ""
        # Handle case where product_name or quantity might be None during creation
        name = self.product_name or "Unknown Item"
        qty = self.quantity or 0
        return f"{name}{variant_info} x {qty}"
    
    def save(self, *args, **kwargs):
        """Calculate total price"""
        self.total_price = self.unit_price * self.quantity
        super().save(*args, **kwargs)
    
    def get_total_price(self):
        """Get total price for this item"""
        return self.unit_price * self.quantity


class OrderStatusHistory(models.Model):
    """
    Order Status History Model
    Track all status changes for an order
    """
    
    order = models.ForeignKey(
        Order,
        on_delete=models.CASCADE,
        related_name='status_history',
        help_text="Order this history belongs to"
    )
    
    status = models.CharField(
        max_length=20,
        choices=Order.STATUS_CHOICES,
        help_text="Status at this point"
    )
    
    notes = models.TextField(
        max_length=500,
        blank=True,
        help_text="Notes about this status change"
    )
    
    created_by = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        help_text="User who made this change"
    )
    
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'order_status_history'
        verbose_name = 'Order Status History'
        verbose_name_plural = 'Order Status Histories'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['order', '-created_at']),
        ]
    
    # def __str__(self):
    #     return f"{self.order.order_number} - {self.get_status_display()} at {self.created_at}"
    
    
    def __str__(self):
        # Safely access the order number
        order_ref = self.order.order_number if self.order and self.order.order_number else "Unassigned Order"
        return f"{order_ref} - {self.get_status_display()} at {self.created_at or 'Pending'}"


class OrderNote(models.Model):
    """
    Order Notes Model
    Additional notes/comments on orders
    """
    
    order = models.ForeignKey(
        Order,
        on_delete=models.CASCADE,
        related_name='notes',
        help_text="Order this note belongs to"
    )
    
    note = models.TextField(
        max_length=1000,
        help_text="Note content"
    )
    
    is_customer_visible = models.BooleanField(
        default=False,
        help_text="Whether customer can see this note"
    )
    
    created_by = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        help_text="User who created this note"
    )
    
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'order_notes'
        verbose_name = 'Order Note'
        verbose_name_plural = 'Order Notes'
        ordering = ['-created_at']
    
    # def __str__(self):
    #     return f"Note on {self.order.order_number}"
    
    def __str__(self):
        order_ref = self.order.order_number if self.order and self.order.order_number else "Unassigned Order"
        return f"Note on {order_ref}"