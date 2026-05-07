# backend/apps/products/models.py
"""
Product Models - Categories, Products, Images, Variants, Inventory
Complete product catalog management system
"""

from django.db import models
from django.utils.text import slugify
from django.core.validators import MinValueValidator, MaxValueValidator
from django.utils import timezone
from apps.users.models import User


class Category(models.Model):
    """
    Product Category Model - Hierarchical structure
    Supports parent-child relationships for nested categories
    """
    
    name = models.CharField(
        max_length=100,
        unique=True,
        help_text="Category name (e.g., 'Gaming Mouse')"
    )
    
    slug = models.SlugField(
        max_length=150,
        unique=True,
        help_text="URL-friendly version of name"
    )
    
    parent = models.ForeignKey(
        'self',
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name='children',
        help_text="Parent category for hierarchical structure"
    )
    
    description = models.TextField(
        blank=True,
        help_text="Category description"
    )
    
    image = models.ImageField(
        upload_to='categories/%Y/%m/',
        blank=True,
        null=True,
        help_text="Category banner image"
    )
    
    icon = models.CharField(
        max_length=50,
        blank=True,
        help_text="Icon class or emoji for category"
    )
    
    # SEO fields
    meta_title = models.CharField(
        max_length=150,
        blank=True,
        help_text="SEO meta title"
    )
    
    meta_description = models.TextField(
        max_length=300,
        blank=True,
        help_text="SEO meta description"
    )
    
    # Status
    is_active = models.BooleanField(
        default=True,
        help_text="Whether category is visible on site"
    )
    
    # Display order
    display_order = models.IntegerField(
        default=0,
        help_text="Order in which to display (lower = first)"
    )
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'categories'
        verbose_name = 'Category'
        verbose_name_plural = 'Categories'
        ordering = ['display_order', 'name']
        indexes = [
            models.Index(fields=['slug']),
            models.Index(fields=['is_active']),
            models.Index(fields=['parent', 'display_order']),
        ]
    
    def __str__(self):
        return self.name
    
    def save(self, *args, **kwargs):
        """Auto-generate slug from name if not provided"""
        if not self.slug:
            self.slug = slugify(self.name)
        super().save(*args, **kwargs)
    
    def get_full_path(self):
        """Get full category path (e.g., 'Electronics > Gaming > Mouse')"""
        if self.parent:
            return f"{self.parent.get_full_path()} > {self.name}"
        return self.name
    
    def get_all_children(self):
        """Get all descendant categories recursively"""
        children = list(self.children.all())
        for child in list(children):
            children.extend(child.get_all_children())
        return children
    
    def get_products_count(self):
        """Get total number of products in this category"""
        return self.products.filter(is_active=True).count()


class Brand(models.Model):
    """
    Product Brand/Manufacturer Model
    """
    
    name = models.CharField(
        max_length=100,
        unique=True,
        help_text="Brand name (e.g., 'Logitech', 'Razer')"
    )
    
    slug = models.SlugField(
        max_length=150,
        unique=True,
        help_text="URL-friendly version of name"
    )
    
    logo = models.ImageField(
        upload_to='brands/',
        blank=True,
        null=True,
        help_text="Brand logo"
    )
    
    description = models.TextField(
        blank=True,
        help_text="Brand description"
    )
    
    website = models.URLField(
        blank=True,
        help_text="Brand official website"
    )
    
    is_active = models.BooleanField(
        default=True,
        help_text="Whether brand is visible"
    )
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'brands'
        verbose_name = 'Brand'
        verbose_name_plural = 'Brands'
        ordering = ['name']
    
    def __str__(self):
        return self.name
    
    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name)
        super().save(*args, **kwargs)


class Product(models.Model):
    """
    Main Product Model
    Core product information and pricing
    """
    
    CONDITION_CHOICES = [
        ('new', 'New'),
        ('refurbished', 'Refurbished'),
        ('used', 'Used'),
    ]
    
    # Basic Information
    name = models.CharField(
        max_length=255,
        help_text="Product name"
    )
    
    slug = models.SlugField(
        max_length=300,
        unique=True,
        help_text="URL-friendly version of name"
    )
    
    sku = models.CharField(
        max_length=100,
        unique=True,
        help_text="Stock Keeping Unit - Unique product identifier"
    )
    
    category = models.ForeignKey(
        Category,
        on_delete=models.SET_NULL,
        null=True,
        related_name='products',
        help_text="Product category"
    )
    
    brand = models.ForeignKey(
        Brand,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='products',
        help_text="Product brand"
    )
    
    # Description
    short_description = models.TextField(
        max_length=500,
        help_text="Brief product description (shown in listings)"
    )
    
    description = models.TextField(
        help_text="Full product description (HTML allowed)"
    )
    
    # Pricing
    price = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        validators=[MinValueValidator(0)],
        help_text="Regular price"
    )
    
    compare_price = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        null=True,
        blank=True,
        validators=[MinValueValidator(0)],
        help_text="Original price (for showing discounts)"
    )
    
    cost_price = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        null=True,
        blank=True,
        validators=[MinValueValidator(0)],
        help_text="Cost price (for profit calculation)"
    )
    
    # Inventory
    track_inventory = models.BooleanField(
        default=True,
        help_text="Whether to track inventory for this product"
    )
    
    # Product Specifications
    weight = models.DecimalField(
        max_digits=8,
        decimal_places=2,
        null=True,
        blank=True,
        help_text="Product weight in kg"
    )
    
    dimensions = models.CharField(
        max_length=100,
        blank=True,
        help_text="Product dimensions (L x W x H in cm)"
    )
    
    condition = models.CharField(
        max_length=20,
        choices=CONDITION_CHOICES,
        default='new',
        help_text="Product condition"
    )
    
    # Badges/Tags
    is_featured = models.BooleanField(
        default=False,
        help_text="Show in featured products section"
    )
    
    is_new_arrival = models.BooleanField(
        default=False,
        help_text="Show 'New' badge"
    )
    
    is_on_sale = models.BooleanField(
        default=False,
        help_text="Show 'Sale' badge"
    )
    
    is_hot_deal = models.BooleanField(
        default=False,
        help_text="Show 'Hot' badge"
    )
    
    # SEO
    meta_title = models.CharField(
        max_length=150,
        blank=True,
        help_text="SEO meta title"
    )
    
    meta_description = models.TextField(
        max_length=300,
        blank=True,
        help_text="SEO meta description"
    )
    
    meta_keywords = models.CharField(
        max_length=255,
        blank=True,
        help_text="SEO keywords (comma-separated)"
    )
    
    # Status
    is_active = models.BooleanField(
        default=True,
        help_text="Whether product is visible on site"
    )
    
    # Statistics
    view_count = models.IntegerField(
        default=0,
        help_text="Number of times product was viewed"
    )
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    published_at = models.DateTimeField(
        null=True,
        blank=True,
        help_text="When product was published"
    )
    
    class Meta:
        db_table = 'products'
        verbose_name = 'Product'
        verbose_name_plural = 'Products'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['slug']),
            models.Index(fields=['sku']),
            models.Index(fields=['is_active', '-created_at']),
            models.Index(fields=['category', 'is_active']),
            models.Index(fields=['brand', 'is_active']),
            models.Index(fields=['is_featured']),
        ]
    
    def __str__(self):
        return self.name
    
    def save(self, *args, **kwargs):
        """Auto-generate slug and set published date"""
        if not self.slug:
            self.slug = slugify(self.name)
        
        # Set published_at when product becomes active
        if self.is_active and not self.published_at:
            self.published_at = timezone.now()
        
        super().save(*args, **kwargs)
    
    def get_discount_percentage(self):
        """Calculate discount percentage"""
        if self.compare_price and self.compare_price > self.price:
            discount = ((self.compare_price - self.price) / self.compare_price) * 100
            return round(discount, 2)
        return 0
    
    def get_profit_margin(self):
        """Calculate profit margin"""
        if self.cost_price:
            profit = ((self.price - self.cost_price) / self.price) * 100
            return round(profit, 2)
        return 0
    
    def is_in_stock(self):
        """Check if product is in stock"""
        if not self.track_inventory:
            return True
        
        try:
            return self.inventory.quantity > 0
        except:
            return False
    
    def get_stock_quantity(self):
        """Get current stock quantity"""
        try:
            return self.inventory.quantity
        except:
            return 0
    
    def get_primary_image(self):
        """Get primary product image"""
        primary = self.images.filter(is_primary=True).first()
        if primary:
            return primary
        return self.images.first()
    
    def get_rating(self):
        """Get average rating"""
        from django.db.models import Avg
        avg = self.reviews.aggregate(Avg('rating'))['rating__avg']
        return round(avg, 1) if avg else 0
    
    def get_review_count(self):
        """Get total number of reviews"""
        return self.reviews.count()
    
    def save(self, *args, **kwargs):
        """Auto-generate slug, set published date, and create inventory"""
        # Generate slug
        if not self.slug:
            self.slug = slugify(self.name)
        
        # Set published_at when product becomes active
        if self.is_active and not self.published_at:
            self.published_at = timezone.now()
        
        # Check if this is a new product
        is_new = self.pk is None
        
        # Save product first
        super().save(*args, **kwargs)
        
        # Create inventory for new products
        if is_new and self.track_inventory:
            Inventory.objects.get_or_create(
                product=self,
                defaults={
                    'quantity': 0,
                    'low_stock_threshold': 10
                }
            )


class ProductImage(models.Model):
    """
    Product Images Model
    Multiple images per product
    """
    
    product = models.ForeignKey(
        Product,
        on_delete=models.CASCADE,
        related_name='images',
        help_text="Product this image belongs to"
    )
    
    image = models.ImageField(
        upload_to='products/%Y/%m/',
        help_text="Product image"
    )
    
    alt_text = models.CharField(
        max_length=255,
        blank=True,
        help_text="Image alt text for SEO"
    )
    
    is_primary = models.BooleanField(
        default=False,
        help_text="Primary/featured image"
    )
    
    display_order = models.IntegerField(
        default=0,
        help_text="Display order"
    )
    
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'product_images'
        verbose_name = 'Product Image'
        verbose_name_plural = 'Product Images'
        ordering = ['display_order', 'created_at']
        indexes = [
            models.Index(fields=['product', 'is_primary']),
        ]
    
    def __str__(self):
        return f"Image for {self.product.name}"
    
    def save(self, *args, **kwargs):
        """Ensure only one primary image per product"""
        if self.is_primary:
            ProductImage.objects.filter(
                product=self.product,
                is_primary=True
            ).exclude(pk=self.pk).update(is_primary=False)
        
        super().save(*args, **kwargs)


class ProductVariant(models.Model):
    """
    Product Variants Model
    For products with variations (size, color, etc.)
    """
    
    product = models.ForeignKey(
        Product,
        on_delete=models.CASCADE,
        related_name='variants',
        help_text="Parent product"
    )
    
    name = models.CharField(
        max_length=100,
        help_text="Variant name (e.g., 'Red - Large')"
    )
    
    sku = models.CharField(
        max_length=100,
        unique=True,
        help_text="Variant SKU"
    )
    
    # Variant attributes
    color = models.CharField(
        max_length=50,
        blank=True,
        help_text="Color variant"
    )
    
    size = models.CharField(
        max_length=50,
        blank=True,
        help_text="Size variant"
    )
    
    # Pricing (can override product price)
    price = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        null=True,
        blank=True,
        validators=[MinValueValidator(0)],
        help_text="Variant-specific price (leave blank to use product price)"
    )
    
    compare_price = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        null=True,
        blank=True,
        validators=[MinValueValidator(0)],
        help_text="Variant compare price"
    )
    
    # Inventory
    quantity = models.IntegerField(
        default=0,
        validators=[MinValueValidator(0)],
        help_text="Available quantity"
    )
    
    # Image (optional, specific to variant)
    image = models.ImageField(
        upload_to='variants/%Y/%m/',
        blank=True,
        null=True,
        help_text="Variant-specific image"
    )
    
    is_active = models.BooleanField(
        default=True,
        help_text="Whether variant is available"
    )
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'product_variants'
        verbose_name = 'Product Variant'
        verbose_name_plural = 'Product Variants'
        ordering = ['product', 'name']
        unique_together = [['product', 'color', 'size']]
        indexes = [
            models.Index(fields=['sku']),
            models.Index(fields=['product', 'is_active']),
        ]
    
    def __str__(self):
        return f"{self.product.name} - {self.name}"
    
    def get_price(self):
        """Get variant price or fallback to product price"""
        return self.price if self.price else self.product.price
    
    def is_in_stock(self):
        """Check if variant is in stock"""
        return self.quantity > 0


class Inventory(models.Model):
    """
    Product Inventory Model
    Track stock levels and movements
    """
    
    product = models.OneToOneField(
        Product,
        on_delete=models.CASCADE,
        related_name='inventory',
        help_text="Product this inventory belongs to"
    )
    
    quantity = models.IntegerField(
        default=0,
        validators=[MinValueValidator(0)],
        help_text="Current stock quantity"
    )
    
    reserved_quantity = models.IntegerField(
        default=0,
        validators=[MinValueValidator(0)],
        help_text="Quantity reserved in pending orders"
    )
    
    low_stock_threshold = models.IntegerField(
        default=10,
        validators=[MinValueValidator(0)],
        help_text="Alert when stock falls below this"
    )
    
    warehouse_location = models.CharField(
        max_length=100,
        blank=True,
        help_text="Physical warehouse location"
    )
    
    # Timestamps
    last_restocked_at = models.DateTimeField(
        null=True,
        blank=True,
        help_text="Last time inventory was restocked"
    )
    
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'inventory'
        verbose_name = 'Inventory'
        verbose_name_plural = 'Inventories'
    
    def __str__(self):
        return f"Inventory for {self.product.name} ({self.quantity} units)"
    
    def available_quantity(self):
        """Get available quantity (total - reserved)"""
        return max(0, self.quantity - self.reserved_quantity)
    
    def is_low_stock(self):
        """Check if stock is below threshold"""
        return self.available_quantity() <= self.low_stock_threshold
    
    def is_out_of_stock(self):
        """Check if out of stock"""
        return self.available_quantity() == 0


class ProductSpecification(models.Model):
    """
    Product Specifications/Attributes
    For detailed product specs (e.g., processor, RAM, etc.)
    """
    
    product = models.ForeignKey(
        Product,
        on_delete=models.CASCADE,
        related_name='specifications',
        help_text="Product these specs belong to"
    )
    
    name = models.CharField(
        max_length=100,
        help_text="Specification name (e.g., 'Processor', 'RAM')"
    )
    
    value = models.CharField(
        max_length=255,
        help_text="Specification value"
    )
    
    display_order = models.IntegerField(
        default=0,
        help_text="Display order"
    )
    
    class Meta:
        db_table = 'product_specifications'
        verbose_name = 'Product Specification'
        verbose_name_plural = 'Product Specifications'
        ordering = ['display_order', 'name']
    
    def __str__(self):
        return f"{self.name}: {self.value}"