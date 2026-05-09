# backend/apps/orders/admin.py
"""
Admin Interface for Order Management
Professional order management with detailed views
"""

from django.contrib import admin
from django.utils.html import format_html
from django.urls import reverse
from django.db.models import Sum
from .models import Order, OrderItem, OrderStatusHistory, OrderNote


class OrderItemInline(admin.TabularInline):
    """Inline admin for Order Items"""
    model = OrderItem
    extra = 0
    fields = ('product_name', 'variant_name', 'quantity', 'unit_price', 'total_price')
    readonly_fields = ('product_name', 'variant_name', 'unit_price', 'total_price')
    can_delete = False


class OrderStatusHistoryInline(admin.TabularInline):
    """Inline admin for Order Status History"""
    model = OrderStatusHistory
    extra = 0
    fields = ('status', 'notes', 'created_by', 'created_at')
    readonly_fields = ('status', 'notes', 'created_by', 'created_at')
    can_delete = False


class OrderNoteInline(admin.StackedInline):
    """Inline admin for Order Notes"""
    model = OrderNote
    extra = 1
    fields = ('note', 'is_customer_visible', 'created_by', 'created_at')
    readonly_fields = ('created_by', 'created_at')


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    """Order Admin Interface"""
    
    inlines = [OrderItemInline, OrderStatusHistoryInline, OrderNoteInline]
    
    list_display = (
        'order_number',
        'customer_display',
        'status_badge',
        'payment_status_badge',
        'total_display',
        'created_at'
    )
    
    list_filter = (
        'status',
        'payment_status',
        'payment_method',
        'created_at',
    )
    
    search_fields = (
        'order_number',
        'user__email',
        'guest_email',
        'guest_name',
        'shipping_full_name'
    )
    
    readonly_fields = (
        'order_number',
        'uuid',
        'created_at',
        'updated_at',
        'confirmed_at',
        'shipped_at',
        'delivered_at',
        'cancelled_at',
        'get_items_count',
        'get_subtotal',
        'get_total'
    )
    
    fieldsets = (
        ('Order Information', {
            'fields': ('order_number', 'uuid', 'status', 'payment_status', 'payment_method')
        }),
        ('Customer Information', {
            'fields': ('user', 'guest_email', 'guest_name', 'guest_phone')
        }),
        ('Shipping Address', {
            'fields': (
                'shipping_address',
                'shipping_full_name',
                'shipping_phone',
                'shipping_address_line1',
                'shipping_address_line2',
                'shipping_city',
                'shipping_state',
                'shipping_postal_code',
                'shipping_country',
            )
        }),
        ('Billing Address', {
            'fields': (
                'billing_same_as_shipping',
                'billing_full_name',
                'billing_phone',
                'billing_address_line1',
                'billing_address_line2',
                'billing_city',
                'billing_state',
                'billing_postal_code',
                'billing_country',
            ),
            'classes': ('collapse',)
        }),
        ('Order Totals', {
            'fields': (
                'get_subtotal',
                'shipping_cost',
                'tax_amount',
                'discount_amount',
                'coupon_code',
                'get_total'
            )
        }),
        ('Shipping & Tracking', {
            'fields': (
                'tracking_number',
                'tracking_url',
            ),
            'classes': ('collapse',)
        }),
        ('Customer Notes', {
            'fields': ('customer_notes',),
            'classes': ('collapse',)
        }),
        ('Admin Notes', {
            'fields': ('admin_notes',),
            'classes': ('collapse',)
        }),
        ('Timestamps', {
            'fields': (
                'created_at',
                'updated_at',
                'confirmed_at',
                'shipped_at',
                'delivered_at',
                'cancelled_at',
            ),
            'classes': ('collapse',)
        }),
    )
    
    actions = [
        'mark_as_confirmed',
        'mark_as_shipped',
        'mark_as_delivered',
        'cancel_order',
        'mark_as_paid'
    ]
    
    date_hierarchy = 'created_at'
    
    def customer_display(self, obj):
        """Display customer information"""
        if obj.user:
            return format_html(
                '<strong>{}</strong><br><small>{}</small>',
                obj.user.get_full_name(),
                obj.user.email
            )
        return format_html(
            '<strong>{}</strong><br><small>{}</small>',
            obj.guest_name,
            obj.guest_email
        )
    customer_display.short_description = 'Customer'
    
    def status_badge(self, obj):
        """Display order status with color"""
        colors = {
            'pending': '#FFC107',
            'confirmed': '#2196F3',
            'processing': '#00BCD4',
            'shipped': '#4CAF50',
            'delivered': '#8BC34A',
            'cancelled': '#F44336',
            'refunded': '#9C27B0',
        }
        color = colors.get(obj.status, '#999')
        return format_html(
            '<span style="background-color: {}; color: white; padding: 5px 10px; border-radius: 3px; font-weight: bold;">{}</span>',
            color,
            obj.get_status_display()
        )
    status_badge.short_description = 'Status'
    
    def payment_status_badge(self, obj):
        """Display payment status with color"""
        colors = {
            'pending': '#FFC107',
            'paid': '#4CAF50',
            'failed': '#F44336',
            'refunded': '#9C27B0',
        }
        color = colors.get(obj.payment_status, '#999')
        return format_html(
            '<span style="background-color: {}; color: white; padding: 5px 10px; border-radius: 3px;">{}</span>',
            color,
            obj.get_payment_status_display()
        )
    payment_status_badge.short_description = 'Payment'
    
    # def total_display(self, obj):
    #     """Display order total"""
    #     return format_html(
    #         '<strong>৳{:,.2f}</strong>',
    #         obj.total
    #     )
    # total_display.short_description = 'Total'
    
    # def get_subtotal(self, obj):
    #     """Get subtotal"""
    #     return f"৳{obj.subtotal:,.2f}"
    # get_subtotal.short_description = 'Subtotal'
    
    # def get_total(self, obj):
    #     """Get total"""
    #     return f"৳{obj.total:,.2f}"
    # get_total.short_description = 'Total Amount'
    
    
    def get_subtotal(self, obj):
        """Get subtotal safely"""
        # If subtotal is None, show 0.00 instead of crashing
        value = obj.subtotal if obj.subtotal is not None else 0.00
        return f"৳{value:,.2f}"
    get_subtotal.short_description = 'Subtotal'
    
    def get_total(self, obj):
        """Get total safely"""
        # If total is None, show 0.00 instead of crashing
        value = obj.total if obj.total is not None else 0.00
        return f"৳{value:,.2f}"
    get_total.short_description = 'Total Amount'

    def total_display(self, obj):
        """Display order total in list view safely"""
        value = obj.total if obj.total is not None else 0.00
        return format_html(
            '<strong>৳{:,.2f}</strong>',
            value
        )
    total_display.short_description = 'Total'
    
    def get_items_count(self, obj):
        """Get number of items"""
        return obj.get_total_items()
    get_items_count.short_description = 'Total Items'
    
    # Custom actions
    def mark_as_confirmed(self, request, queryset):
        """Mark orders as confirmed"""
        count = 0
        for order in queryset:
            if order.status in ['pending']:
                order.mark_as_confirmed()
                count += 1
        self.message_user(request, f'{count} order(s) marked as confirmed.')
    mark_as_confirmed.short_description = 'Mark selected as confirmed'
    
    def mark_as_shipped(self, request, queryset):
        """Mark orders as shipped"""
        count = 0
        for order in queryset:
            if order.status in ['confirmed', 'processing']:
                order.mark_as_shipped()
                count += 1
        self.message_user(request, f'{count} order(s) marked as shipped.')
    mark_as_shipped.short_description = 'Mark selected as shipped'
    
    def mark_as_delivered(self, request, queryset):
        """Mark orders as delivered"""
        count = 0
        for order in queryset:
            if order.status == 'shipped':
                order.mark_as_delivered()
                count += 1
        self.message_user(request, f'{count} order(s) marked as delivered.')
    mark_as_delivered.short_description = 'Mark selected as delivered'
    
    def cancel_order(self, request, queryset):
        """Cancel selected orders"""
        count = 0
        for order in queryset:
            if order.can_be_cancelled():
                order.cancel('Cancelled from admin')
                count += 1
        self.message_user(request, f'{count} order(s) cancelled.')
    cancel_order.short_description = 'Cancel selected orders'
    
    def mark_as_paid(self, request, queryset):
        """Mark orders as paid"""
        count = queryset.filter(payment_status='pending').update(payment_status='paid')
        self.message_user(request, f'{count} order(s) marked as paid.')
    mark_as_paid.short_description = 'Mark selected as paid'


@admin.register(OrderItem)
class OrderItemAdmin(admin.ModelAdmin):
    """Order Item Admin Interface"""
    
    list_display = (
        'order_link',
        'product_name',
        'variant_name',
        'quantity',
        'unit_price',
        'total_price',
        'created_at'
    )
    
    list_filter = ('created_at', 'product')
    
    search_fields = ('order__order_number', 'product_name', 'product_sku')
    
    readonly_fields = ('order', 'product', 'variant', 'product_name', 'product_sku', 'variant_name', 'created_at')
    
    fieldsets = (
        ('Order', {
            'fields': ('order',)
        }),
        ('Product', {
            'fields': ('product', 'product_name', 'product_sku', 'variant', 'variant_name')
        }),
        ('Pricing & Quantity', {
            'fields': ('quantity', 'unit_price', 'total_price')
        }),
        ('Timestamp', {
            'fields': ('created_at',)
        }),
    )
    
    can_delete = False
    
    def order_link(self, obj):
        """Display order number as link"""
        url = reverse('admin:orders_order_change', args=[obj.order.id])
        return format_html('<a href="{}">{}</a>', url, obj.order.order_number)
    order_link.short_description = 'Order'


@admin.register(OrderStatusHistory)
class OrderStatusHistoryAdmin(admin.ModelAdmin):
    """Order Status History Admin Interface"""
    
    list_display = (
        'order_link',
        'status_badge',
        'notes',
        'created_by',
        'created_at'
    )
    
    list_filter = ('status', 'created_at')
    
    search_fields = ('order__order_number', 'notes')
    
    readonly_fields = ('order', 'status', 'notes', 'created_by', 'created_at')
    
    fieldsets = (
        ('Order', {
            'fields': ('order',)
        }),
        ('Status Change', {
            'fields': ('status', 'notes', 'created_by', 'created_at')
        }),
    )
    
    can_delete = False
    
    def order_link(self, obj):
        """Display order number as link"""
        url = reverse('admin:orders_order_change', args=[obj.order.id])
        return format_html('<a href="{}">{}</a>', url, obj.order.order_number)
    order_link.short_description = 'Order'
    
    def status_badge(self, obj):
        """Display status with color"""
        colors = {
            'pending': '#FFC107',
            'confirmed': '#2196F3',
            'processing': '#00BCD4',
            'shipped': '#4CAF50',
            'delivered': '#8BC34A',
            'cancelled': '#F44336',
            'refunded': '#9C27B0',
        }
        color = colors.get(obj.status, '#999')
        return format_html(
            '<span style="background-color: {}; color: white; padding: 3px 8px; border-radius: 3px;">{}</span>',
            color,
            obj.get_status_display()
        )
    status_badge.short_description = 'Status'


@admin.register(OrderNote)
class OrderNoteAdmin(admin.ModelAdmin):
    """Order Notes Admin Interface"""
    
    list_display = (
        'order_link',
        'note_preview',
        'is_customer_visible_badge',
        'created_by',
        'created_at'
    )
    
    list_filter = ('is_customer_visible', 'created_at')
    
    search_fields = ('order__order_number', 'note')
    
    readonly_fields = ('created_at',)
    
    fieldsets = (
        ('Order', {
            'fields': ('order',)
        }),
        ('Note', {
            'fields': ('note', 'is_customer_visible', 'created_by', 'created_at')
        }),
    )
    
    def order_link(self, obj):
        """Display order number as link"""
        url = reverse('admin:orders_order_change', args=[obj.order.id])
        return format_html('<a href="{}">{}</a>', url, obj.order.order_number)
    order_link.short_description = 'Order'
    
    def note_preview(self, obj):
        """Display note preview"""
        preview = obj.note[:100] + '...' if len(obj.note) > 100 else obj.note
        return preview
    note_preview.short_description = 'Note'
    
    def is_customer_visible_badge(self, obj):
        """Display visibility badge"""
        if obj.is_customer_visible:
            return format_html(
                '<span style="color: green;">✓ Visible</span>'
            )
        return format_html(
            '<span style="color: gray;">✗ Internal</span>'
        )
    is_customer_visible_badge.short_description = 'Visible to Customer'