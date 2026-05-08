# backend/apps/cart/admin.py
"""
Admin Interface for Cart Management
"""

from django.contrib import admin
from django.utils.html import format_html
from .models import Cart, CartItem, Wishlist, SavedForLater


class CartItemInline(admin.TabularInline):
    """Inline admin for Cart Items"""
    model = CartItem
    extra = 0
    fields = ('product', 'variant', 'quantity', 'price_at_addition', 'get_total_price', 'added_at')
    readonly_fields = ('get_total_price', 'added_at', 'price_at_addition')
    
    def get_total_price(self, obj):
        return f"৳{obj.get_total_price():,.2f}"
    get_total_price.short_description = 'Total'


@admin.register(Cart)
class CartAdmin(admin.ModelAdmin):
    """Cart Admin Interface"""
    
    inlines = [CartItemInline]
    
    list_display = (
        'cart_owner',
        'get_total_items',
        'get_cart_total',
        'cart_type',
        'updated_at',
        'created_at'
    )
    
    list_filter = ('created_at', 'updated_at')
    
    search_fields = ('user__email', 'session_id')
    
    readonly_fields = ('created_at', 'updated_at', 'get_total_items', 'get_cart_total')
    
    fieldsets = (
        ('Cart Owner', {
            'fields': ('user', 'session_id')
        }),
        ('Cart Summary', {
            'fields': ('get_total_items', 'get_cart_total')
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at')
        }),
    )
    
    def cart_owner(self, obj):
        if obj.user:
            return format_html(
                '<strong>{}</strong><br><small>{}</small>',
                obj.user.get_full_name(),
                obj.user.email
            )
        return format_html(
            '<span style="color: #999;">Guest</span><br><small>{}</small>',
            obj.session_id[:20] if obj.session_id else 'No session'
        )
    cart_owner.short_description = 'Owner'
    
    def cart_type(self, obj):
        if obj.user:
            return format_html(
                '<span style="background-color: #4CAF50; color: white; padding: 3px 8px; border-radius: 3px; font-size: 11px;">USER</span>'
            )
        return format_html(
            '<span style="background-color: #FF9800; color: white; padding: 3px 8px; border-radius: 3px; font-size: 11px;">GUEST</span>'
        )
    cart_type.short_description = 'Type'
    
    def get_cart_total(self, obj):
        total = obj.get_total()
        return f"৳{total:,.2f}"
    get_cart_total.short_description = 'Cart Total'


@admin.register(CartItem)
class CartItemAdmin(admin.ModelAdmin):
    """Cart Item Admin Interface"""
    
    list_display = (
        'product',
        'variant',
        'cart_owner',
        'quantity',
        'price_at_addition',
        'get_total',
        'is_available_badge',
        'added_at'
    )
    
    list_filter = ('added_at', 'product__category')
    
    search_fields = (
        'product__name',
        'cart__user__email',
        'cart__session_id'
    )
    
    readonly_fields = ('added_at', 'updated_at', 'get_total')
    
    fieldsets = (
        ('Cart', {
            'fields': ('cart',)
        }),
        ('Product', {
            'fields': ('product', 'variant')
        }),
        ('Quantity & Price', {
            'fields': ('quantity', 'price_at_addition', 'get_total')
        }),
        ('Timestamps', {
            'fields': ('added_at', 'updated_at')
        }),
    )
    
    def cart_owner(self, obj):
        if obj.cart.user:
            return obj.cart.user.email
        return f"Guest ({obj.cart.session_id[:10]}...)"
    cart_owner.short_description = 'Cart Owner'
    
    def get_total(self, obj):
        return f"৳{obj.get_total_price():,.2f}"
    get_total.short_description = 'Line Total'
    
    def is_available_badge(self, obj):
        if obj.is_available():
            return format_html(
                '<span style="color: green;">✓ Available</span>'
            )
        return format_html(
            '<span style="color: red;">✗ Unavailable</span>'
        )
    is_available_badge.short_description = 'Status'


@admin.register(Wishlist)
class WishlistAdmin(admin.ModelAdmin):
    """Wishlist Admin Interface"""
    
    list_display = (
        'user',
        'product',
        'variant',
        'get_current_price',
        'is_in_stock_badge',
        'added_at'
    )
    
    list_filter = ('added_at', 'product__category')
    
    search_fields = (
        'user__email',
        'user__first_name',
        'user__last_name',
        'product__name'
    )
    
    readonly_fields = ('added_at',)
    
    fieldsets = (
        ('User', {
            'fields': ('user',)
        }),
        ('Product', {
            'fields': ('product', 'variant')
        }),
        ('Notes', {
            'fields': ('notes',)
        }),
        ('Timestamp', {
            'fields': ('added_at',)
        }),
    )
    
    def get_current_price(self, obj):
        price = obj.get_current_price()
        return f"৳{price:,.2f}"
    get_current_price.short_description = 'Current Price'
    
    def is_in_stock_badge(self, obj):
        if obj.is_in_stock():
            return format_html(
                '<span style="color: green;">✓ In Stock</span>'
            )
        return format_html(
            '<span style="color: red;">✗ Out of Stock</span>'
        )
    is_in_stock_badge.short_description = 'Stock Status'
    
    actions = ['move_to_cart']
    
    def move_to_cart(self, request, queryset):
        """Move selected wishlist items to cart"""
        moved = 0
        for item in queryset:
            try:
                item.move_to_cart()
                moved += 1
            except Exception as e:
                self.message_user(request, f"Error moving {item}: {str(e)}", level='error')
        
        self.message_user(request, f'{moved} items moved to cart successfully.')
    move_to_cart.short_description = 'Move selected items to cart'


@admin.register(SavedForLater)
class SavedForLaterAdmin(admin.ModelAdmin):
    """Saved For Later Admin Interface"""
    
    list_display = (
        'user',
        'product',
        'variant',
        'quantity',
        'saved_at'
    )
    
    list_filter = ('saved_at', 'product__category')
    
    search_fields = (
        'user__email',
        'product__name'
    )
    
    readonly_fields = ('saved_at',)
    
    fieldsets = (
        ('User', {
            'fields': ('user',)
        }),
        ('Product', {
            'fields': ('product', 'variant', 'quantity')
        }),
        ('Timestamp', {
            'fields': ('saved_at',)
        }),
    )
    
    actions = ['move_to_cart']
    
    def move_to_cart(self, request, queryset):
        """Move selected saved items back to cart"""
        moved = 0
        for item in queryset:
            try:
                item.move_to_cart()
                moved += 1
            except Exception as e:
                self.message_user(request, f"Error moving {item}: {str(e)}", level='error')
        
        self.message_user(request, f'{moved} items moved to cart successfully.')
    move_to_cart.short_description = 'Move selected items to cart'