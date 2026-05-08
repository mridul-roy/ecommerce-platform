# backend/apps/cart/models.py
"""
Cart and Wishlist Models
Handles shopping cart and wishlist functionality
"""

from django.db import models
from django.core.validators import MinValueValidator
from apps.users.models import User
from apps.products.models import Product, ProductVariant


class Cart(models.Model):
    """
    Shopping Cart Model
    Supports both authenticated users and guest sessions
    """
    
    user = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name='cart',
        help_text="Cart owner (null for guest carts)"
    )
    
    session_id = models.CharField(
        max_length=255,
        null=True,
        blank=True,
        db_index=True,
        help_text="Session ID for guest carts"
    )
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'carts'
        verbose_name = 'Cart'
        verbose_name_plural = 'Carts'
        ordering = ['-updated_at']
        indexes = [
            models.Index(fields=['user']),
            models.Index(fields=['session_id']),
        ]
    
    def __str__(self):
        if self.user:
            return f"Cart for {self.user.email}"
        return f"Guest Cart ({self.session_id[:8]}...)"
    
    def get_total_items(self):
        """Get total number of items in cart"""
        return self.items.aggregate(
            total=models.Sum('quantity')
        )['total'] or 0
    
    def get_subtotal(self):
        """Calculate cart subtotal"""
        total = 0
        for item in self.items.all():
            total += item.get_total_price()
        return total
    
    def get_total(self):
        """Calculate cart total (can add tax, shipping later)"""
        return self.get_subtotal()
    
    def clear(self):
        """Remove all items from cart"""
        self.items.all().delete()
    
    def merge_with_session_cart(self, session_cart):
        """
        Merge guest cart with user cart after login
        """
        for session_item in session_cart.items.all():
            # Check if item already exists in user cart
            existing_item = self.items.filter(
                product=session_item.product,
                variant=session_item.variant
            ).first()
            
            if existing_item:
                # Add quantities
                existing_item.quantity += session_item.quantity
                existing_item.save()
            else:
                # Move item to user cart
                session_item.cart = self
                session_item.save()
        
        # Delete the session cart
        session_cart.delete()


class CartItem(models.Model):
    """
    Cart Item Model
    Individual products in a cart
    """
    
    cart = models.ForeignKey(
        Cart,
        on_delete=models.CASCADE,
        related_name='items',
        help_text="Cart this item belongs to"
    )
    
    product = models.ForeignKey(
        Product,
        on_delete=models.CASCADE,
        related_name='cart_items',
        help_text="Product in cart"
    )
    
    variant = models.ForeignKey(
        ProductVariant,
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name='cart_items',
        help_text="Product variant (if applicable)"
    )
    
    quantity = models.PositiveIntegerField(
        default=1,
        validators=[MinValueValidator(1)],
        help_text="Quantity of this item"
    )
    
    # Store price at time of adding (in case product price changes)
    price_at_addition = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        help_text="Product price when added to cart"
    )
    
    added_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'cart_items'
        verbose_name = 'Cart Item'
        verbose_name_plural = 'Cart Items'
        ordering = ['-added_at']
        unique_together = [['cart', 'product', 'variant']]
        indexes = [
            models.Index(fields=['cart']),
            models.Index(fields=['product']),
        ]
    
    def __str__(self):
        variant_info = f" ({self.variant.name})" if self.variant else ""
        return f"{self.product.name}{variant_info} x {self.quantity}"
    
    def save(self, *args, **kwargs):
        """Save price at time of adding if not set"""
        if not self.price_at_addition:
            if self.variant:
                self.price_at_addition = self.variant.get_price()
            else:
                self.price_at_addition = self.product.price
        super().save(*args, **kwargs)
    
    def get_unit_price(self):
        """Get current unit price"""
        if self.variant:
            return self.variant.get_price()
        return self.product.price
    
    def get_total_price(self):
        """Calculate total price for this cart item"""
        return self.get_unit_price() * self.quantity
    
    def is_available(self):
        """Check if product is still available"""
        if not self.product.is_active:
            return False
        
        if self.variant:
            return self.variant.is_active and self.variant.is_in_stock()
        
        return self.product.is_in_stock()
    
    def get_available_quantity(self):
        """Get maximum available quantity"""
        if self.variant:
            return self.variant.quantity
        
        if self.product.track_inventory:
            return self.product.get_stock_quantity()
        
        return 999  # Unlimited
    
    def update_quantity(self, new_quantity):
        """Update quantity with stock validation"""
        max_qty = self.get_available_quantity()
        
        if new_quantity > max_qty:
            raise ValueError(f"Only {max_qty} items available in stock")
        
        if new_quantity < 1:
            raise ValueError("Quantity must be at least 1")
        
        self.quantity = new_quantity
        self.save()


class Wishlist(models.Model):
    """
    Wishlist Model
    Save products for later
    """
    
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='wishlist_items',
        help_text="User who saved this product"
    )
    
    product = models.ForeignKey(
        Product,
        on_delete=models.CASCADE,
        related_name='wishlisted_by',
        help_text="Product in wishlist"
    )
    
    variant = models.ForeignKey(
        ProductVariant,
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name='wishlisted_by',
        help_text="Specific variant (if applicable)"
    )
    
    added_at = models.DateTimeField(auto_now_add=True)
    
    # Optional: Add notes
    notes = models.TextField(
        max_length=500,
        blank=True,
        help_text="Personal notes about this item"
    )
    
    class Meta:
        db_table = 'wishlist'
        verbose_name = 'Wishlist Item'
        verbose_name_plural = 'Wishlist Items'
        ordering = ['-added_at']
        unique_together = [['user', 'product', 'variant']]
        indexes = [
            models.Index(fields=['user', '-added_at']),
            models.Index(fields=['product']),
        ]
    
    def __str__(self):
        variant_info = f" ({self.variant.name})" if self.variant else ""
        return f"{self.user.email} - {self.product.name}{variant_info}"
    
    def is_in_stock(self):
        """Check if wishlisted item is in stock"""
        if self.variant:
            return self.variant.is_in_stock()
        return self.product.is_in_stock()
    
    def get_current_price(self):
        """Get current price of the item"""
        if self.variant:
            return self.variant.get_price()
        return self.product.price
    
    def move_to_cart(self):
        """
        Move item from wishlist to cart
        Returns the CartItem created
        """
        # Get or create cart for user
        cart, _ = Cart.objects.get_or_create(user=self.user)
        
        # Check if already in cart
        cart_item, created = CartItem.objects.get_or_create(
            cart=cart,
            product=self.product,
            variant=self.variant,
            defaults={'quantity': 1}
        )
        
        if not created:
            # Already in cart, just increase quantity
            cart_item.quantity += 1
            cart_item.save()
        
        # Remove from wishlist
        self.delete()
        
        return cart_item


class SavedForLater(models.Model):
    """
    Saved For Later Model
    Items moved from cart but not deleted
    """
    
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='saved_items',
        help_text="User who saved this item"
    )
    
    product = models.ForeignKey(
        Product,
        on_delete=models.CASCADE,
        related_name='saved_by',
        help_text="Product saved for later"
    )
    
    variant = models.ForeignKey(
        ProductVariant,
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name='saved_by',
        help_text="Product variant (if applicable)"
    )
    
    quantity = models.PositiveIntegerField(
        default=1,
        validators=[MinValueValidator(1)],
        help_text="Quantity saved"
    )
    
    saved_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'saved_for_later'
        verbose_name = 'Saved For Later'
        verbose_name_plural = 'Saved For Later'
        ordering = ['-saved_at']
        unique_together = [['user', 'product', 'variant']]
    
    def __str__(self):
        variant_info = f" ({self.variant.name})" if self.variant else ""
        return f"{self.user.email} - {self.product.name}{variant_info} x {self.quantity}"
    
    def move_to_cart(self):
        """Move item back to cart"""
        cart, _ = Cart.objects.get_or_create(user=self.user)
        
        cart_item, created = CartItem.objects.get_or_create(
            cart=cart,
            product=self.product,
            variant=self.variant,
            defaults={'quantity': self.quantity}
        )
        
        if not created:
            cart_item.quantity += self.quantity
            cart_item.save()
        
        self.delete()
        return cart_item