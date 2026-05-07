# backend/apps/products/admin.py
"""
Admin Interface for Product Management
Professional admin with inline editing, filters, and actions
"""

from django.contrib import admin
from django.utils.html import format_html
from django.db.models import Sum, Count
from django.urls import reverse
from django.utils.safestring import mark_safe
from .models import (
    Category, Brand, Product, ProductImage, 
    ProductVariant, Inventory, ProductSpecification
)


# ===================================
# INLINE ADMINS
# ===================================

class ProductImageInline(admin.TabularInline):
    """Inline admin for Product Images"""
    model = ProductImage
    extra = 1
    fields = ('image', 'alt_text', 'is_primary', 'display_order')
    readonly_fields = ('image_preview',)
    
    def image_preview(self, obj):
        if obj.image:
            return format_html(
                '<img src="{}" width="100" height="100" style="object-fit: cover;" />',
                obj.image.url
            )
        return "No image"
    image_preview.short_description = 'Preview'


class ProductVariantInline(admin.TabularInline):
    """Inline admin for Product Variants"""
    model = ProductVariant
    extra = 0
    fields = ('name', 'sku', 'color', 'size', 'price', 'quantity', 'is_active')


class InventoryInline(admin.StackedInline):
    """Inline admin for Inventory"""
    model = Inventory
    can_delete = False
    fields = (
        'quantity', 
        'reserved_quantity', 
        'low_stock_threshold', 
        'warehouse_location',
        'last_restocked_at'
    )
    readonly_fields = ('last_restocked_at',)


class ProductSpecificationInline(admin.TabularInline):
    """Inline admin for Product Specifications"""
    model = ProductSpecification
    extra = 1
    fields = ('name', 'value', 'display_order')


# ===================================
# CATEGORY ADMIN
# ===================================

@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    """Category Admin Interface"""
    
    list_display = (
        'name',
        'parent',
        'get_products_count',
        'is_active_badge',
        'display_order',
        'created_at'
    )
    
    list_filter = ('is_active', 'parent', 'created_at')
    
    search_fields = ('name', 'description', 'slug')
    
    prepopulated_fields = {'slug': ('name',)}
    
    readonly_fields = ('created_at', 'updated_at', 'get_full_path')
    
    fieldsets = (
        ('Basic Information', {
            'fields': ('name', 'slug', 'parent', 'description', 'icon')
        }),
        ('Media', {
            'fields': ('image',)
        }),
        ('SEO', {
            'fields': ('meta_title', 'meta_description'),
            'classes': ('collapse',)
        }),
        ('Display Settings', {
            'fields': ('is_active', 'display_order')
        }),
        ('Hierarchy', {
            'fields': ('get_full_path',),
            'classes': ('collapse',)
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    def is_active_badge(self, obj):
        if obj.is_active:
            return format_html(
                '<span style="color: green;">● Active</span>'
            )
        return format_html(
            '<span style="color: red;">● Inactive</span>'
        )
    is_active_badge.short_description = 'Status'
    
    def get_full_path(self, obj):
        return obj.get_full_path()
    get_full_path.short_description = 'Full Path'


# ===================================
# BRAND ADMIN
# ===================================

@admin.register(Brand)
class BrandAdmin(admin.ModelAdmin):
    """Brand Admin Interface"""
    
    list_display = (
        'name',
        'logo_preview',
        'website',
        'product_count',
        'is_active_badge',
        'created_at'
    )
    
    list_filter = ('is_active', 'created_at')
    
    search_fields = ('name', 'description')
    
    prepopulated_fields = {'slug': ('name',)}
    
    readonly_fields = ('created_at', 'updated_at', 'logo_preview_large')
    
    fieldsets = (
        ('Basic Information', {
            'fields': ('name', 'slug', 'description', 'website')
        }),
        ('Logo', {
            'fields': ('logo', 'logo_preview_large')
        }),
        ('Settings', {
            'fields': ('is_active',)
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    def logo_preview(self, obj):
        if obj.logo:
            return format_html(
                '<img src="{}" width="50" height="50" style="object-fit: contain;" />',
                obj.logo.url
            )
        return "No logo"
    logo_preview.short_description = 'Logo'
    
    def logo_preview_large(self, obj):
        if obj.logo:
            return format_html(
                '<img src="{}" width="200" style="object-fit: contain;" />',
                obj.logo.url
            )
        return "No logo uploaded"
    logo_preview_large.short_description = 'Logo Preview'
    
    def product_count(self, obj):
        count = obj.products.filter(is_active=True).count()
        return f"{count} products"
    product_count.short_description = 'Products'
    
    def is_active_badge(self, obj):
        if obj.is_active:
            return format_html('<span style="color: green;">● Active</span>')
        return format_html('<span style="color: red;">● Inactive</span>')
    is_active_badge.short_description = 'Status'


# ===================================
# PRODUCT ADMIN
# ===================================

@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    """Product Admin Interface with all features"""
    
    inlines = [
        ProductImageInline,
        ProductVariantInline,
        InventoryInline,
        ProductSpecificationInline
    ]
    
    list_display = (
        'product_preview',
        'name',
        'category',
        'brand',
        'price_display',
        'stock_status',
        'badges',
        'is_active_badge',
        'created_at'
    )
    
    list_filter = (
        'is_active',
        'is_featured',
        'is_new_arrival',
        'is_on_sale',
        'is_hot_deal',
        'condition',
        'category',
        'brand',
        'created_at'
    )
    
    search_fields = ('name', 'sku', 'description', 'short_description')
    
    prepopulated_fields = {'slug': ('name',)}
    
    readonly_fields = (
        'created_at',
        'updated_at',
        'published_at',
        'view_count',
        'get_discount_display',
        'get_profit_display',
        'primary_image_preview'
    )
    
    list_per_page = 25
    
    date_hierarchy = 'created_at'
    
    fieldsets = (
        ('Basic Information', {
            'fields': (
                'name',
                'slug',
                'sku',
                'category',
                'brand',
                'condition'
            )
        }),
        ('Description', {
            'fields': ('short_description', 'description')
        }),
        ('Pricing', {
            'fields': (
                'price',
                'compare_price',
                'cost_price',
                'get_discount_display',
                'get_profit_display'
            )
        }),
        ('Inventory', {
            'fields': ('track_inventory',)
        }),
        ('Product Details', {
            'fields': ('weight', 'dimensions'),
            'classes': ('collapse',)
        }),
        ('Badges & Features', {
            'fields': (
                'is_featured',
                'is_new_arrival',
                'is_on_sale',
                'is_hot_deal'
            )
        }),
        ('SEO', {
            'fields': ('meta_title', 'meta_description', 'meta_keywords'),
            'classes': ('collapse',)
        }),
        ('Status & Statistics', {
            'fields': (
                'is_active',
                'view_count',
                'published_at'
            )
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    actions = [
        'make_active',
        'make_inactive',
        'mark_as_featured',
        'mark_as_sale',
        'duplicate_products'
    ]
    
    # Custom display methods
    def product_preview(self, obj):
        """Show product image thumbnail"""
        primary_image = obj.get_primary_image()
        if primary_image:
            return format_html(
                '<img src="{}" width="60" height="60" style="object-fit: cover; border-radius: 4px;" />',
                primary_image.image.url
            )
        return format_html(
            '<div style="width: 60px; height: 60px; background: #f0f0f0; display: flex; align-items: center; justify-content: center; border-radius: 4px;">No Image</div>'
        )
    product_preview.short_description = 'Image'
    
    def price_display(self, obj):
        """Display price with discount"""
        html = f'<strong>৳{obj.price:,.2f}</strong>'
        
        if obj.compare_price and obj.compare_price > obj.price:
            discount = obj.get_discount_percentage()
            html += f'<br><small style="color: #999; text-decoration: line-through;">৳{obj.compare_price:,.2f}</small>'
            html += f'<br><span style="color: #e74c3c; font-weight: bold;">-{discount}%</span>'
        
        return format_html(html)
    price_display.short_description = 'Price'
    
    def stock_status(self, obj):
        """Display stock status with color"""
        if not obj.track_inventory:
            return format_html('<span style="color: blue;">∞ Unlimited</span>')
        
        stock = obj.get_stock_quantity()
        
        if stock == 0:
            return format_html('<span style="color: red; font-weight: bold;">✗ Out of Stock</span>')
        elif stock <= 10:
            return format_html('<span style="color: orange; font-weight: bold;">⚠ Low ({} left)</span>', stock)
        else:
            return format_html('<span style="color: green;">✓ In Stock ({})</span>', stock)
    stock_status.short_description = 'Stock'
    
    def badges(self, obj):
        """Display product badges"""
        badges = []
        
        if obj.is_featured:
            badges.append('<span style="background: #3498db; color: white; padding: 2px 6px; border-radius: 3px; font-size: 10px; margin-right: 3px;">FEATURED</span>')
        if obj.is_new_arrival:
            badges.append('<span style="background: #2ecc71; color: white; padding: 2px 6px; border-radius: 3px; font-size: 10px; margin-right: 3px;">NEW</span>')
        if obj.is_on_sale:
            badges.append('<span style="background: #e74c3c; color: white; padding: 2px 6px; border-radius: 3px; font-size: 10px; margin-right: 3px;">SALE</span>')
        if obj.is_hot_deal:
            badges.append('<span style="background: #f39c12; color: white; padding: 2px 6px; border-radius: 3px; font-size: 10px; margin-right: 3px;">HOT</span>')
        
        return format_html(''.join(badges)) if badges else '—'
    badges.short_description = 'Badges'
    
    def is_active_badge(self, obj):
        if obj.is_active:
            return format_html('<span style="color: green;">● Active</span>')
        return format_html('<span style="color: red;">● Inactive</span>')
    is_active_badge.short_description = 'Status'
    
    def get_discount_display(self, obj):
        discount = obj.get_discount_percentage()
        if discount:
            return f"{discount}% off"
        return "No discount"
    get_discount_display.short_description = 'Discount'
    
    def get_profit_display(self, obj):
        profit = obj.get_profit_margin()
        if profit:
            return f"{profit}% margin"
        return "Not calculated"
    get_profit_display.short_description = 'Profit Margin'
    
    def primary_image_preview(self, obj):
        primary = obj.get_primary_image()
        if primary:
            return format_html(
                '<img src="{}" width="300" style="border-radius: 8px;" />',
                primary.image.url
            )
        return "No primary image"
    primary_image_preview.short_description = 'Primary Image'
    
    # Custom actions
    def make_active(self, request, queryset):
        updated = queryset.update(is_active=True)
        self.message_user(request, f'{updated} products marked as active.')
    make_active.short_description = 'Mark selected products as active'
    
    def make_inactive(self, request, queryset):
        updated = queryset.update(is_active=False)
        self.message_user(request, f'{updated} products marked as inactive.')
    make_inactive.short_description = 'Mark selected products as inactive'
    
    def mark_as_featured(self, request, queryset):
        updated = queryset.update(is_featured=True)
        self.message_user(request, f'{updated} products marked as featured.')
    mark_as_featured.short_description = 'Mark as featured'
    
    def mark_as_sale(self, request, queryset):
        updated = queryset.update(is_on_sale=True)
        self.message_user(request, f'{updated} products marked as on sale.')
    mark_as_sale.short_description = 'Mark as on sale'
    
    def duplicate_products(self, request, queryset):
        """Duplicate selected products"""
        duplicated = 0
        for product in queryset:
            # Store original ID for related objects
            original_id = product.id
            
            # Duplicate product
            product.pk = None
            product.name = f"{product.name} (Copy)"
            product.slug = f"{product.slug}-copy"
            product.sku = f"{product.sku}-COPY"
            product.save()
            
            duplicated += 1
        
        self.message_user(request, f'{duplicated} products duplicated successfully.')
    duplicate_products.short_description = 'Duplicate selected products'


# ===================================
# INVENTORY ADMIN
# ===================================

@admin.register(Inventory)
class InventoryAdmin(admin.ModelAdmin):
    """Inventory Admin Interface"""
    
    list_display = (
        'product',
        'quantity_display',
        'reserved_quantity',
        'available_quantity_display',
        'stock_status',
        'warehouse_location',
        'last_restocked_at'
    )
    
    list_filter = ('warehouse_location', 'last_restocked_at')
    
    search_fields = ('product__name', 'product__sku', 'warehouse_location')
    
    readonly_fields = ('updated_at', 'available_quantity_display')
    
    fieldsets = (
        ('Product', {
            'fields': ('product',)
        }),
        ('Stock Levels', {
            'fields': (
                'quantity',
                'reserved_quantity',
                'available_quantity_display',
                'low_stock_threshold'
            )
        }),
        ('Location', {
            'fields': ('warehouse_location',)
        }),
        ('Timestamps', {
            'fields': ('last_restocked_at', 'updated_at')
        }),
    )
    
    def quantity_display(self, obj):
        return f"{obj.quantity} units"
    quantity_display.short_description = 'Total Quantity'
    
    def available_quantity_display(self, obj):
        available = obj.available_quantity()
        return f"{available} units"
    available_quantity_display.short_description = 'Available'
    
    def stock_status(self, obj):
        if obj.is_out_of_stock():
            return format_html('<span style="color: red; font-weight: bold;">✗ Out of Stock</span>')
        elif obj.is_low_stock():
            return format_html('<span style="color: orange; font-weight: bold;">⚠ Low Stock</span>')
        else:
            return format_html('<span style="color: green;">✓ In Stock</span>')
    stock_status.short_description = 'Status'


# ===================================
# PRODUCT VARIANT ADMIN
# ===================================

@admin.register(ProductVariant)
class ProductVariantAdmin(admin.ModelAdmin):
    """Product Variant Admin Interface"""
    
    list_display = (
        'name',
        'product',
        'sku',
        'color',
        'size',
        'price_display',
        'quantity',
        'stock_status',
        'is_active'
    )
    
    list_filter = ('is_active', 'color', 'size', 'product__category')
    
    search_fields = ('name', 'sku', 'product__name')
    
    readonly_fields = ('created_at', 'updated_at')
    
    fieldsets = (
        ('Product', {
            'fields': ('product', 'name', 'sku')
        }),
        ('Variant Attributes', {
            'fields': ('color', 'size', 'image')
        }),
        ('Pricing', {
            'fields': ('price', 'compare_price')
        }),
        ('Inventory', {
            'fields': ('quantity',)
        }),
        ('Status', {
            'fields': ('is_active',)
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    def price_display(self, obj):
        price = obj.get_price()
        return f"৳{price:,.2f}"
    price_display.short_description = 'Price'
    
    def stock_status(self, obj):
        if obj.is_in_stock():
            return format_html('<span style="color: green;">✓ In Stock</span>')
        return format_html('<span style="color: red;">✗ Out of Stock</span>')
    stock_status.short_description = 'Stock'


# Customize admin site
admin.site.site_header = "E-Commerce Product Management"
admin.site.index_title = "Product Administration"