# ============================================================
# MODULE 2 - PRODUCT MODELS IMPLEMENTATION GUIDE
# ============================================================

## 📁 FILE PLACEMENT

Replace/Create these files in your backend project:

1. **backend/apps/products/models.py** ← Replace with products_models.py
2. **backend/apps/products/admin.py** ← Replace with products_admin.py
3. **backend/apps/products/signals.py** ← Create new file from products_signals.py
4. **backend/apps/products/apps.py** ← Replace with products_apps.py

---

## 🔧 STEP-BY-STEP SETUP

### Step 1: Update Your Files

```bash
cd backend/apps/products/

# Backup existing files (optional)
copy models.py models.py.backup
copy admin.py admin.py.backup

# Replace with new content
# Copy content from the provided files
```

### Step 2: Create Media Directories

```bash
cd backend
mkdir -p media/products
mkdir -p media/categories
mkdir -p media/brands
mkdir -p media/variants
```

### Step 3: Create Migrations

```bash
# Activate virtual environment
venv\Scripts\activate

# Create migrations
python manage.py makemigrations products

# You should see output like:
# Migrations for 'products':
#   apps\products\migrations\0001_initial.py
#     - Create model Category
#     - Create model Brand
#     - Create model Product
#     - Create model ProductImage
#     - Create model ProductVariant
#     - Create model Inventory
#     - Create model ProductSpecification
```

### Step 4: Run Migrations

```bash
python manage.py migrate products

# You should see:
# Running migrations:
#   Applying products.0001_initial... OK
```

### Step 5: Run Server and Test

```bash
python manage.py runserver
```

Visit: **http://localhost:8000/admin**

You should now see new sections:
- Categories
- Brands
- Products
- Inventory
- Product Variants

---

## ✅ WHAT YOU GET

### 📦 7 Models Created:

1. **Category** - Hierarchical product categories
   - Parent-child relationships
   - SEO fields
   - Display ordering

2. **Brand** - Product manufacturers/brands
   - Logo upload
   - Brand website
   - Active/inactive status

3. **Product** - Main product information
   - Comprehensive product details
   - Pricing (regular, compare, cost)
   - SEO optimization
   - Multiple badges (Featured, New, Sale, Hot)
   - View tracking

4. **ProductImage** - Multiple images per product
   - Primary image selection
   - Alt text for SEO
   - Display ordering

5. **ProductVariant** - Product variations
   - Color/Size variants
   - Variant-specific pricing
   - Individual inventory per variant

6. **Inventory** - Stock management
   - Quantity tracking
   - Reserved quantity (for pending orders)
   - Low stock alerts
   - Warehouse location

7. **ProductSpecification** - Technical specs
   - Key-value specifications
   - Display ordering

---

## 🎨 ADMIN FEATURES

### Product Admin:
✅ **Inline Editing**
   - Add images directly
   - Manage variants inline
   - Edit inventory inline
   - Add specifications inline

✅ **Advanced Display**
   - Product image thumbnails
   - Price with discount percentage
   - Stock status with colors
   - Multiple badges display

✅ **Bulk Actions**
   - Mark as active/inactive
   - Mark as featured
   - Mark as on sale
   - Duplicate products

✅ **Filters & Search**
   - Filter by category, brand, status
   - Search by name, SKU, description
   - Date hierarchy

### Category Admin:
✅ Hierarchical view
✅ Product count per category
✅ Full path display
✅ Image preview

### Brand Admin:
✅ Logo preview (small & large)
✅ Product count
✅ Website link

### Inventory Admin:
✅ Stock level tracking
✅ Available quantity calculation
✅ Low stock warnings
✅ Out of stock alerts

---

## 🧪 TESTING THE MODELS

### Test 1: Create Sample Data via Admin

1. **Create Categories:**
   - Go to Categories → Add Category
   - Create: "Gaming Peripherals" (parent)
   - Create: "Gaming Mouse" (parent: Gaming Peripherals)
   - Create: "Gaming Keyboard" (parent: Gaming Peripherals)

2. **Create a Brand:**
   - Go to Brands → Add Brand
   - Name: "Logitech"
   - Upload logo (optional)
   - Save

3. **Create a Product:**
   - Go to Products → Add Product
   - Fill in:
     - Name: "Logitech G502 HERO Gaming Mouse"
     - SKU: "LOG-G502-HERO"
     - Category: Gaming Mouse
     - Brand: Logitech
     - Price: 4500.00
     - Compare Price: 6000.00 (shows 25% discount)
     - Short description: "High-performance gaming mouse..."
     - Description: "Full description here..."
   
   - **Add Images** (inline):
     - Upload 3-4 product images
     - Mark one as primary
   
   - **Set Inventory** (inline):
     - Quantity: 50
     - Low stock threshold: 10
   
   - **Add Specifications** (inline):
     - DPI: "25,600 DPI"
     - Sensor: "HERO 25K"
     - Buttons: "11 Programmable Buttons"
     - Weight: "121g"
   
   - Check "Is Featured", "Is Active"
   - Save

4. **View the Product:**
   - Should see:
     ✓ Image thumbnail in list
     ✓ Price with discount badge
     ✓ Stock status: "In Stock (50)"
     ✓ Featured badge
     ✓ All inline data saved

---

## 💻 TEST VIA DJANGO SHELL

```bash
python manage.py shell
```

```python
from apps.products.models import Category, Brand, Product

# Create category
category = Category.objects.create(
    name="Gaming Mouse",
    slug="gaming-mouse",
    description="High-performance gaming mice",
    is_active=True
)
print(f"✅ Category created: {category.name}")

# Create brand
brand = Brand.objects.create(
    name="Razer",
    slug="razer",
    description="For Gamers. By Gamers.",
    is_active=True
)
print(f"✅ Brand created: {brand.name}")

# Create product
product = Product.objects.create(
    name="Razer DeathAdder V3",
    slug="razer-deathadder-v3",
    sku="RZR-DA-V3",
    category=category,
    brand=brand,
    price=3999.00,
    compare_price=4999.00,
    short_description="Iconic gaming mouse, refined",
    description="The Razer DeathAdder V3 is a legend reborn...",
    is_active=True,
    is_featured=True
)
print(f"✅ Product created: {product.name}")
print(f"✅ Discount: {product.get_discount_percentage()}%")
print(f"✅ Inventory auto-created: {product.inventory}")
print(f"✅ Stock: {product.is_in_stock()}")

# Add product image
from apps.products.models import ProductImage
# Note: You'll need an actual image file
# image = ProductImage.objects.create(
#     product=product,
#     image='path/to/image.jpg',
#     is_primary=True
# )

# Add specifications
from apps.products.models import ProductSpecification
ProductSpecification.objects.create(
    product=product,
    name="Sensor",
    value="Focus Pro 30K Optical Sensor"
)
ProductSpecification.objects.create(
    product=product,
    name="DPI",
    value="30,000 DPI"
)
print(f"✅ Specifications added: {product.specifications.count()}")

# Query products
print(f"\nTotal products: {Product.objects.count()}")
print(f"Active products: {Product.objects.filter(is_active=True).count()}")
print(f"Featured products: {Product.objects.filter(is_featured=True).count()}")
print(f"Products on sale: {Product.objects.filter(is_on_sale=True).count()}")
```

---

## 📊 DATABASE TABLES CREATED

After migration, you'll have these new tables:

1. **categories** - Product categories
2. **brands** - Product brands
3. **products** - Main product table
4. **product_images** - Product photos
5. **product_variants** - Product variations
6. **inventory** - Stock levels
7. **product_specifications** - Product specs

Check in MySQL:

```sql
USE ecommerce_db;

-- View all tables
SHOW TABLES;

-- View product table structure
DESCRIBE products;

-- View sample data
SELECT id, name, sku, price, category_id, brand_id, is_active 
FROM products;

-- Count products by category
SELECT c.name, COUNT(p.id) as product_count
FROM categories c
LEFT JOIN products p ON c.id = p.category_id
GROUP BY c.id, c.name;
```

---

## 🎯 KEY FEATURES EXPLAINED

### 1. **Hierarchical Categories**
```python
# Parent category
electronics = Category.objects.create(name="Electronics")

# Child category
gaming = Category.objects.create(name="Gaming", parent=electronics)

# Grandchild category
mouse = Category.objects.create(name="Mouse", parent=gaming)

# Get full path
print(mouse.get_full_path())  # "Electronics > Gaming > Mouse"

# Get all descendants
all_children = electronics.get_all_children()
```

### 2. **Automatic Discount Calculation**
```python
product = Product.objects.get(sku="LOG-G502")
product.price = 4500
product.compare_price = 6000

# Automatic calculation
discount = product.get_discount_percentage()  # Returns 25.0
```

### 3. **Inventory Auto-Creation**
```python
# When you create a product with track_inventory=True
product = Product.objects.create(
    name="Test Product",
    track_inventory=True,
    # ... other fields
)

# Inventory is automatically created via signals
print(product.inventory)  # <Inventory object>
print(product.inventory.quantity)  # 0 (default)
```

### 4. **Primary Image Selection**
```python
# Only ONE primary image per product
image1 = ProductImage.objects.create(product=product, is_primary=True)
image2 = ProductImage.objects.create(product=product, is_primary=True)

# image1.is_primary is automatically set to False
# image2.is_primary remains True
```

### 5. **Stock Management**
```python
inventory = product.inventory
inventory.quantity = 100
inventory.reserved_quantity = 20  # Orders being processed
inventory.save()

available = inventory.available_quantity()  # Returns 80
is_low = inventory.is_low_stock()  # Checks threshold
is_out = inventory.is_out_of_stock()  # Returns False
```

---

## 🚨 TROUBLESHOOTING

### Error: "No such table: products"
**Solution:**
```bash
python manage.py migrate products
```

### Error: "FOREIGN KEY constraint failed"
**Solution:** Make sure User models are migrated first
```bash
python manage.py migrate users
python manage.py migrate products
```

### Images not uploading
**Solution:** Check MEDIA settings in settings.py
```python
MEDIA_URL = '/media/'
MEDIA_ROOT = BASE_DIR / 'media'
```

And in urls.py (for development):
```python
from django.conf import settings
from django.conf.urls.static import static

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
```

### Inventory not auto-created
**Solution:** Check signals are imported in apps.py:
```python
def ready(self):
    import apps.products.signals
```

---

## 📈 NEXT STEPS

Now that products are set up:

1. ✅ User models complete
2. ✅ Product models complete
3. ⏳ Create Cart models (Module 3)
4. ⏳ Create Order models (Module 4)
5. ⏳ Create Payment models (Module 5)
6. ⏳ Create Review models (Module 6)
7. ⏳ Build REST API endpoints
8. ⏳ Build Frontend

---

## 📝 SUMMARY

You now have a complete, production-ready product management system with:

- ✅ Hierarchical categories
- ✅ Brand management
- ✅ Full product catalog
- ✅ Multiple images per product
- ✅ Product variants (colors, sizes)
- ✅ Inventory tracking
- ✅ Auto-discount calculation
- ✅ Stock alerts
- ✅ Professional admin interface
- ✅ SEO optimization
- ✅ Product specifications

**Status:** ✅ Module 2 Complete!

**Ready for Module 3: Cart & Wishlist Models?** 🛒