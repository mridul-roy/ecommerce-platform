# backend/apps/payments/admin.py
"""
Admin Interface for Payment Management
Professional payment admin with detailed views
"""

from django.contrib import admin
from django.utils.html import format_html
from django.db.models import Sum
from .models import PaymentGateway, Payment, Transaction, Refund, PaymentMethod


class TransactionInline(admin.TabularInline):
    """Inline admin for Transactions"""
    model = Transaction
    extra = 0
    fields = ('transaction_type', 'amount', 'status', 'gateway_transaction_id', 'created_at')
    readonly_fields = ('transaction_type', 'amount', 'status', 'gateway_transaction_id', 'created_at')
    can_delete = False


class RefundInline(admin.TabularInline):
    """Inline admin for Refunds"""
    model = Refund
    extra = 0
    fields = ('refund_number', 'amount', 'reason', 'status', 'created_at')
    readonly_fields = ('refund_number', 'amount', 'reason', 'status', 'created_at')
    can_delete = False


@admin.register(PaymentGateway)
class PaymentGatewayAdmin(admin.ModelAdmin):
    """Payment Gateway Admin Interface"""
    
    list_display = (
        'display_name',
        'name',
        'is_active_badge',
        'is_production_badge',
        'transaction_fee_percentage',
        'transaction_fee_fixed',
        'updated_at'
    )
    
    list_filter = ('is_active', 'is_production', 'name')
    
    search_fields = ('name', 'display_name', 'description')
    
    readonly_fields = ('created_at', 'updated_at')
    
    fieldsets = (
        ('Gateway Information', {
            'fields': ('name', 'display_name', 'description')
        }),
        ('Credentials', {
            'fields': ('api_key', 'api_secret', 'additional_config'),
            'classes': ('collapse',),
            'description': '⚠️ Keep these credentials secure!'
        }),
        ('Settings', {
            'fields': (
                'is_active',
                'is_production',
                'transaction_fee_percentage',
                'transaction_fee_fixed',
                'min_amount',
                'max_amount'
            )
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    def is_active_badge(self, obj):
        if obj.is_active:
            return format_html(
                '<span style="color: green; font-weight: bold;">● Active</span>'
            )
        return format_html(
            '<span style="color: red; font-weight: bold;">● Inactive</span>'
        )
    is_active_badge.short_description = 'Status'
    
    def is_production_badge(self, obj):
        if obj.is_production:
            return format_html(
                '<span style="background: #F44336; color: white; padding: 3px 8px; border-radius: 3px; font-size: 11px;">PRODUCTION</span>'
            )
        return format_html(
            '<span style="background: #FF9800; color: white; padding: 3px 8px; border-radius: 3px; font-size: 11px;">SANDBOX</span>'
        )
    is_production_badge.short_description = 'Environment'


@admin.register(Payment)
class PaymentAdmin(admin.ModelAdmin):
    """Payment Admin Interface"""
    
    inlines = [TransactionInline, RefundInline]
    
    list_display = (
        'payment_number',
        'order_link',
        'customer_display',
        'gateway',
        'amount_display',
        'status_badge',
        'currency',
        'created_at'
    )
    
    list_filter = (
        'status',
        'gateway',
        'currency',
        'created_at'
    )
    
    search_fields = (
        'payment_number',
        'order__order_number',
        'customer_email',
        'customer_phone',
        'gateway_transaction_id'
    )
    
    readonly_fields = (
        'id',
        'payment_number',
        'created_at',
        'updated_at',
        'completed_at',
        'gateway_response'
    )
    
    fieldsets = (
        ('Payment Information', {
            'fields': (
                'id',
                'payment_number',
                'order',
                'user',
                'status'
            )
        }),
        ('Gateway Information', {
            'fields': (
                'gateway',
                'gateway_transaction_id',
                'gateway_response'
            )
        }),
        ('Amount Details', {
            'fields': (
                'amount',
                'transaction_fee',
                'net_amount',
                'currency'
            )
        }),
        ('Customer Information', {
            'fields': (
                'customer_email',
                'customer_phone',
                'description'
            )
        }),
        ('Error Information', {
            'fields': ('error_message',),
            'classes': ('collapse',)
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at', 'completed_at'),
            'classes': ('collapse',)
        }),
    )
    
    actions = ['mark_as_completed', 'mark_as_failed']
    
    date_hierarchy = 'created_at'
    
    def order_link(self, obj):
        """Display order as link"""
        from django.urls import reverse
        url = reverse('admin:orders_order_change', args=[obj.order.id])
        return format_html(
            '<a href="{}">{}</a>',
            url,
            obj.order.order_number
        )
    order_link.short_description = 'Order'
    
    def customer_display(self, obj):
        """Display customer info"""
        return format_html(
            '{}<br><small>{}</small>',
            obj.customer_email,
            obj.customer_phone or '-'
        )
    customer_display.short_description = 'Customer'
    
    def amount_display(self, obj):
        """Display amount with currency"""
        return format_html(
            '<strong>{} {:,.2f}</strong><br>'
            '<small style="color: #999;">Fee: {:,.2f}</small>',
            obj.currency,
            obj.amount,
            obj.transaction_fee
        )
    amount_display.short_description = 'Amount'
    
    def status_badge(self, obj):
        """Display status with color badge"""
        colors = {
            'pending': '#FFC107',
            'processing': '#2196F3',
            'completed': '#4CAF50',
            'failed': '#F44336',
            'cancelled': '#9E9E9E',
            'refunded': '#9C27B0',
        }
        color = colors.get(obj.status, '#999')
        return format_html(
            '<span style="background-color: {}; color: white; padding: 5px 10px; border-radius: 3px; font-weight: bold;">{}</span>',
            color,
            obj.get_status_display()
        )
    status_badge.short_description = 'Status'
    
    def mark_as_completed(self, request, queryset):
        """Mark selected payments as completed"""
        count = 0
        for payment in queryset.filter(status='pending'):
            payment.mark_as_completed()
            count += 1
        self.message_user(request, f'{count} payment(s) marked as completed.')
    mark_as_completed.short_description = 'Mark selected as completed'
    
    def mark_as_failed(self, request, queryset):
        """Mark selected payments as failed"""
        count = queryset.filter(
            status__in=['pending', 'processing']
        ).update(status='failed')
        self.message_user(request, f'{count} payment(s) marked as failed.')
    mark_as_failed.short_description = 'Mark selected as failed'


@admin.register(Transaction)
class TransactionAdmin(admin.ModelAdmin):
    """Transaction Admin Interface"""
    
    list_display = (
        'id',
        'payment_link',
        'transaction_type_badge',
        'amount_display',
        'status_badge',
        'gateway_transaction_id',
        'created_at'
    )
    
    list_filter = ('transaction_type', 'status', 'created_at')
    
    search_fields = (
        'payment__payment_number',
        'gateway_transaction_id',
        'description'
    )
    
    readonly_fields = ('id', 'created_at', 'completed_at', 'gateway_response')
    
    fieldsets = (
        ('Transaction Information', {
            'fields': ('id', 'payment', 'transaction_type', 'status')
        }),
        ('Amount', {
            'fields': ('amount', 'description')
        }),
        ('Gateway Details', {
            'fields': ('gateway_transaction_id', 'gateway_response'),
            'classes': ('collapse',)
        }),
        ('Timestamps', {
            'fields': ('created_at', 'completed_at'),
            'classes': ('collapse',)
        }),
    )
    
    can_delete = False
    
    def payment_link(self, obj):
        """Display payment as link"""
        from django.urls import reverse
        url = reverse('admin:payments_payment_change', args=[obj.payment.id])
        return format_html(
            '<a href="{}">{}</a>',
            url,
            obj.payment.payment_number
        )
    payment_link.short_description = 'Payment'
    
    def transaction_type_badge(self, obj):
        """Display transaction type with badge"""
        colors = {
            'charge': '#2196F3',
            'refund': '#F44336',
            'adjustment': '#FF9800',
        }
        color = colors.get(obj.transaction_type, '#999')
        return format_html(
            '<span style="background-color: {}; color: white; padding: 3px 8px; border-radius: 3px; font-size: 11px;">{}</span>',
            color,
            obj.get_transaction_type_display()
        )
    transaction_type_badge.short_description = 'Type'
    
    def amount_display(self, obj):
        """Display amount"""
        return format_html('<strong>৳{:,.2f}</strong>', obj.amount)
    amount_display.short_description = 'Amount'
    
    def status_badge(self, obj):
        """Display status with color"""
        colors = {
            'pending': '#FFC107',
            'completed': '#4CAF50',
            'failed': '#F44336',
        }
        color = colors.get(obj.status, '#999')
        return format_html(
            '<span style="background-color: {}; color: white; padding: 3px 8px; border-radius: 3px;">{}</span>',
            color,
            obj.get_status_display()
        )
    status_badge.short_description = 'Status'


@admin.register(Refund)
class RefundAdmin(admin.ModelAdmin):
    """Refund Admin Interface"""
    
    list_display = (
        'refund_number',
        'payment_link',
        'amount_display',
        'reason',
        'status_badge',
        'created_at'
    )
    
    list_filter = ('status', 'reason', 'created_at')
    
    search_fields = (
        'refund_number',
        'payment__payment_number',
        'notes',
        'gateway_refund_id'
    )
    
    readonly_fields = ('id', 'refund_number', 'created_at', 'updated_at', 'completed_at')
    
    fieldsets = (
        ('Refund Information', {
            'fields': ('id', 'refund_number', 'payment', 'order', 'status')
        }),
        ('Refund Details', {
            'fields': ('amount', 'reason', 'notes')
        }),
        ('Gateway', {
            'fields': ('gateway_refund_id',),
            'classes': ('collapse',)
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at', 'completed_at'),
            'classes': ('collapse',)
        }),
    )
    
    actions = ['approve_refunds', 'reject_refunds']
    
    def payment_link(self, obj):
        """Display payment as link"""
        from django.urls import reverse
        url = reverse('admin:payments_payment_change', args=[obj.payment.id])
        return format_html(
            '<a href="{}">{}</a>',
            url,
            obj.payment.payment_number
        )
    payment_link.short_description = 'Payment'
    
    def amount_display(self, obj):
        """Display amount"""
        return format_html('<strong>৳{:,.2f}</strong>', obj.amount)
    amount_display.short_description = 'Amount'
    
    def status_badge(self, obj):
        """Display status with color"""
        colors = {
            'pending': '#FFC107',
            'processing': '#2196F3',
            'completed': '#4CAF50',
            'failed': '#F44336',
            'rejected': '#9E9E9E',
        }
        color = colors.get(obj.status, '#999')
        return format_html(
            '<span style="background-color: {}; color: white; padding: 5px 10px; border-radius: 3px; font-weight: bold;">{}</span>',
            color,
            obj.get_status_display()
        )
    status_badge.short_description = 'Status'
    
    def approve_refunds(self, request, queryset):
        """Approve selected refunds"""
        count = 0
        for refund in queryset.filter(status='pending'):
            refund.mark_as_completed()
            count += 1
        self.message_user(request, f'{count} refund(s) approved and completed.')
    approve_refunds.short_description = 'Approve selected refunds'
    
    def reject_refunds(self, request, queryset):
        """Reject selected refunds"""
        count = queryset.filter(status='pending').update(status='rejected')
        self.message_user(request, f'{count} refund(s) rejected.')
    reject_refunds.short_description = 'Reject selected refunds'


@admin.register(PaymentMethod)
class PaymentMethodAdmin(admin.ModelAdmin):
    """Payment Method Admin Interface"""
    
    list_display = (
        'user',
        'method_type_badge',
        'card_display',
        'gateway',
        'is_default_badge',
        'is_active_badge',
        'created_at'
    )
    
    list_filter = ('method_type', 'is_default', 'is_active', 'gateway')
    
    search_fields = (
        'user__email',
        'card_last_four',
        'card_brand',
        'wallet_identifier'
    )
    
    readonly_fields = ('created_at', 'updated_at')
    
    fieldsets = (
        ('User', {
            'fields': ('user', 'gateway', 'method_type')
        }),
        ('Card Details', {
            'fields': ('card_last_four', 'card_brand', 'card_expiry'),
            'classes': ('collapse',)
        }),
        ('Mobile Wallet', {
            'fields': ('wallet_identifier',),
            'classes': ('collapse',)
        }),
        ('Gateway Token', {
            'fields': ('gateway_token',),
            'classes': ('collapse',),
            'description': '⚠️ Sensitive data - handle with care!'
        }),
        ('Settings', {
            'fields': ('is_default', 'is_active')
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    def method_type_badge(self, obj):
        """Display method type"""
        colors = {
            'card': '#2196F3',
            'mobile_wallet': '#4CAF50',
            'bank_account': '#9C27B0',
        }
        color = colors.get(obj.method_type, '#999')
        return format_html(
            '<span style="background-color: {}; color: white; padding: 3px 8px; border-radius: 3px; font-size: 11px;">{}</span>',
            color,
            obj.get_method_type_display()
        )
    method_type_badge.short_description = 'Type'
    
    def card_display(self, obj):
        """Display card info"""
        if obj.card_last_four:
            return format_html(
                '{} •••• {}',
                obj.card_brand or 'Card',
                obj.card_last_four
            )
        if obj.wallet_identifier:
            return obj.wallet_identifier
        return '—'
    card_display.short_description = 'Details'
    
    def is_default_badge(self, obj):
        """Display default status"""
        if obj.is_default:
            return format_html(
                '<span style="background: #4CAF50; color: white; padding: 3px 8px; border-radius: 3px; font-size: 11px;">DEFAULT</span>'
            )
        return '—'
    is_default_badge.short_description = 'Default'
    
    def is_active_badge(self, obj):
        """Display active status"""
        if obj.is_active:
            return format_html('<span style="color: green;">● Active</span>')
        return format_html('<span style="color: red;">● Inactive</span>')
    is_active_badge.short_description = 'Status'