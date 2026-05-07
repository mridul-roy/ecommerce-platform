# ============================================================
# MODULE 1.2 - USER MODELS IMPLEMENTATION GUIDE
# ============================================================

## 📁 FILE PLACEMENT

Place these files in your backend project:

1. **backend/apps/users/models.py** ← Replace with users_models.py
2. **backend/apps/users/admin.py** ← Replace with users_admin.py
3. **backend/apps/users/signals.py** ← Create new file from users_signals.py
4. **backend/apps/users/apps.py** ← Replace with users_apps.py

---

## 🔧 STEP-BY-STEP SETUP

### Step 1: Update Your Files

```bash
cd backend/apps/users/

# Backup existing files (optional)
copy models.py models.py.backup
copy admin.py admin.py.backup

# Replace with new content
# Copy content from the provided files
```

### Step 2: Verify Settings

Make sure `config/settings.py` has:

```python
AUTH_USER_MODEL = 'users.User'

INSTALLED_APPS = [
    'django.contrib.admin',
    'django.contrib.auth',
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'django.contrib.staticfiles',
    
    # Third-party
    'rest_framework',
    'rest_framework_simplejwt',
    'corsheaders',
    'django_filters',
    
    # Local apps
    'apps.users',  # ✓ Users app registered
    'apps.products',
    'apps.orders',
    'apps.cart',
    'apps.payments',
    'apps.reviews',
]
```

### Step 3: Create Media Directories

```bash
cd backend
mkdir -p media/avatars
```

### Step 4: Make Migrations

```bash
# Activate virtual environment
venv\Scripts\activate

# Create migrations
python manage.py makemigrations users

# You should see output like:
# Migrations for 'users':
#   apps\users\migrations\0001_initial.py
#     - Create model User
#     - Create model UserProfile
#     - Create model Address
#     - Create model EmailVerification
#     - Create model PasswordResetToken
```

### Step 5: Run Migrations

```bash
python manage.py migrate

# You should see:
# Running migrations:
#   Applying users.0001_initial... OK
```

### Step 6: Create Superuser

```bash
python manage.py createsuperuser

# Follow the prompts:
Email: admin@example.com
First name: Admin
Last name: User
Password: ********
Password (again): ********
```

### Step 7: Run Server and Test

```bash
python manage.py runserver
```

Visit: **http://localhost:8000/admin**

Login with your superuser credentials.

---

## ✅ VERIFICATION CHECKLIST

After setup, verify these in Django Admin:

### 1. User Model Working
- [ ] Can create new users
- [ ] Email is used for login (not username)
- [ ] User profile automatically created
- [ ] Phone number validation works
- [ ] Full name displays correctly

### 2. User Profile
- [ ] Profile exists for each user
- [ ] Can upload avatar image
- [ ] Gender dropdown works
- [ ] Language/currency preferences saved

### 3. Address Management
- [ ] Can add multiple addresses per user
- [ ] Address type dropdown (shipping/billing/both)
- [ ] Default address logic works (only one default per type)
- [ ] Phone validation works
- [ ] Full address formatting works

### 4. Admin Interface
- [ ] User list displays correctly
- [ ] Search works (email, name, phone)
- [ ] Filters work (active, verified, staff)
- [ ] Inline profile editing works
- [ ] Inline address editing works
- [ ] Status badges display (verified, active)

---

## 🧪 TESTING THE MODELS

### Test 1: Create User Programmatically

Create `backend/test_user_models.py`:

```python
import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from apps.users.models import User, Address

# Create a user
user = User.objects.create_user(
    email='test@example.com',
    password='testpass123',
    first_name='Test',
    last_name='User',
    phone_number='+8801712345678'
)

print(f"✅ User created: {user.get_full_name()}")
print(f"✅ Profile auto-created: {user.profile}")

# Create an address
address = Address.objects.create(
    user=user,
    full_name='Test User',
    phone_number='+8801712345678',
    address_line1='123 Main Street',
    city='Dhaka',
    postal_code='1200',
    country='Bangladesh',
    address_type='both',
    is_default=True
)

print(f"✅ Address created: {address.get_full_address()}")

# Test queries
print(f"\nTotal users: {User.objects.count()}")
print(f"Active users: {User.objects.filter(is_active=True).count()}")
print(f"Verified users: {User.objects.filter(is_verified=True).count()}")
```

Run it:
```bash
python test_user_models.py
```

### Test 2: Django Shell

```bash
python manage.py shell
```

```python
from apps.users.models import User, Address

# Get all users
users = User.objects.all()
print(f"Total users: {users.count()}")

# Get user with addresses
user = User.objects.first()
print(f"User: {user.get_full_name()}")
print(f"Addresses: {user.addresses.count()}")

# Get default shipping address
default_shipping = user.addresses.filter(
    address_type='shipping',
    is_default=True
).first()
print(f"Default shipping: {default_shipping}")
```

---

## 📊 DATABASE TABLES CREATED

After migration, you'll have these tables:

1. **users** - Main user table
2. **user_profiles** - Extended user information
3. **addresses** - User addresses
4. **email_verifications** - Email verification tokens
5. **password_reset_tokens** - Password reset tokens

Check in MySQL:

```bash
mysql -u root -p
```

```sql
USE ecommerce_db;
SHOW TABLES;

-- View user table structure
DESCRIBE users;

-- View data
SELECT id, email, first_name, last_name, is_active, date_joined FROM users;
```

---

## 🎨 WHAT YOU GET

### Admin Features:
✅ Professional user management interface
✅ Inline profile editing
✅ Inline address management
✅ Color-coded status badges
✅ Advanced search and filters
✅ Organized fieldsets
✅ Custom actions

### Model Features:
✅ Email-based authentication (no username)
✅ Auto-created user profiles
✅ Multiple addresses per user
✅ Default address management
✅ Phone number validation
✅ Email verification system (ready for implementation)
✅ Password reset system (ready for implementation)

---

## 🚀 NEXT STEPS

After verifying everything works:

1. ✅ User models complete
2. ⏳ Create Product models (Module 2)
3. ⏳ Create API endpoints for users
4. ⏳ Implement JWT authentication
5. ⏳ Add email verification logic

---

## ❓ TROUBLESHOOTING

### Error: "No such table: users"
**Solution:** Run migrations
```bash
python manage.py migrate
```

### Error: "AUTH_USER_MODEL refers to model 'users.User'"
**Solution:** Ensure settings.py has:
```python
AUTH_USER_MODEL = 'users.User'
```

### Error: "Cannot create migrations for app without migrations directory"
**Solution:** 
```bash
mkdir apps\users\migrations
echo. > apps\users\migrations\__init__.py
```

### Error: "django.core.exceptions.ImproperlyConfigured"
**Solution:** Make sure apps.py has correct name:
```python
name = 'apps.users'  # Not just 'users'
```

### Profile not auto-created
**Solution:** Check if signals are imported in apps.py:
```python
def ready(self):
    import apps.users.signals
```

---

## 📝 SUMMARY

You now have a complete, production-ready user management system with:

- Custom user model with email authentication
- Automatic profile creation
- Multiple address management
- Professional admin interface
- Email verification foundation
- Password reset foundation

**Status:** ✅ Module 1.2 Complete!

Ready to move to **Module 2: Product Models**? 🚀