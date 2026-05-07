# =====================================================
# E-COMMERCE PLATFORM - MySQL Setup Guide
# =====================================================

## STEP-BY-STEP SETUP FOR WINDOWS

### 1. CREATE MYSQL DATABASE

Open Command Prompt and run:

```cmd
mysql -u root -p
```

Then execute these SQL commands:

```sql
-- Create database
CREATE DATABASE ecommerce_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Create user (optional, you can use root)
CREATE USER 'ecommerce_user'@'localhost' IDENTIFIED BY 'ecommerce2024';

-- Grant permissions
GRANT ALL PRIVILEGES ON ecommerce_db.* TO 'ecommerce_user'@'localhost';
FLUSH PRIVILEGES;

-- Verify
SHOW DATABASES;
USE ecommerce_db;
SHOW TABLES;

-- Exit
EXIT;
```

### 2. INSTALL PYTHON DEPENDENCIES

```cmd
cd backend
venv\Scripts\activate
pip install -r requirements.txt
```

If `mysqlclient` installation fails, try:

```cmd
pip install pymysql
```

Then create `backend/config/__init__.py`:

```python
import pymysql
pymysql.install_as_MySQLdb()
```

### 3. SETUP ENVIRONMENT VARIABLES

Copy `.env.example` to `.env` and update:

```env
DB_ENGINE=mysql
DB_NAME=ecommerce_db
DB_USER=root
DB_PASSWORD=your_mysql_root_password
DB_HOST=localhost
DB_PORT=3306
```

### 4. PLACE CONFIGURATION FILES

Copy these files to your backend folder:

1. `database.py` → `backend/config/database.py`
2. `settings.py` → `backend/config/settings.py`
3. `.env.example` → `backend/.env` (then edit with your passwords)

### 5. CREATE LOGS DIRECTORY

```cmd
cd backend
mkdir logs
```

### 6. TEST DATABASE CONNECTION

Create `backend/test_connection.py`:

```python
import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from django.db import connection

try:
    with connection.cursor() as cursor:
        cursor.execute("SELECT DATABASE();")
        db_name = cursor.fetchone()
        print(f"✅ Connected to database: {db_name[0]}")
        
        cursor.execute("SELECT VERSION();")
        version = cursor.fetchone()
        print(f"✅ MySQL version: {version[0]}")
        
        print("\n✅ Database connection successful!")
except Exception as e:
    print(f"❌ Connection failed: {e}")
```

Run it:

```cmd
python test_connection.py
```

### 7. RUN MIGRATIONS

```cmd
python manage.py makemigrations
python manage.py migrate
```

### 8. CREATE SUPERUSER

```cmd
python manage.py createsuperuser
```

### 9. RUN DEVELOPMENT SERVER

```cmd
python manage.py runserver
```

Visit: http://localhost:8000/admin

---

## SWITCHING TO POSTGRESQL LATER

When you're ready to switch to PostgreSQL:

1. Install PostgreSQL
2. Create database in PostgreSQL
3. Update `.env`:
   ```env
   DB_ENGINE=postgresql
   DB_NAME=ecommerce_db
   DB_USER=postgres
   DB_PASSWORD=postgres_password
   DB_HOST=localhost
   DB_PORT=5432
   ```
4. Install driver:
   ```cmd
   pip install psycopg2-binary
   ```
5. Run migrations again:
   ```cmd
   python manage.py migrate
   ```

That's it! The abstraction layer handles everything else.

---

## TROUBLESHOOTING

### Error: "No module named MySQLdb"
**Solution:** 
```cmd
pip install pymysql
```
Add to `config/__init__.py`:
```python
import pymysql
pymysql.install_as_MySQLdb()
```

### Error: "Access denied for user"
**Solution:** Check your `.env` file password matches MySQL password

### Error: "Can't connect to MySQL server"
**Solution:** 
1. Check MySQL service is running (Services → MySQL)
2. Verify port 3306 is correct
3. Check firewall settings

### Error: "mysqlclient failed to install"
**Solution:** Download from https://www.lfd.uci.edu/~gohlke/pythonlibs/#mysqlclient
Or use pymysql as alternative

---

## FILE STRUCTURE AFTER SETUP

```
backend/
├── apps/
│   ├── __init__.py
│   ├── users/
│   ├── products/
│   ├── orders/
│   ├── cart/
│   ├── payments/
│   └── reviews/
├── config/
│   ├── __init__.py          # Add pymysql patch here if needed
│   ├── settings.py          # Main settings (use provided version)
│   ├── database.py          # Database abstraction layer
│   ├── urls.py
│   ├── asgi.py
│   └── wsgi.py
├── media/
├── static/
├── templates/
├── logs/
│   └── django.log
├── .env                     # Your environment variables
├── .gitignore
├── manage.py
├── requirements.txt
└── test_connection.py       # Test script
```

---

## NEXT STEPS

After successful database connection:

1. ✅ Database connected
2. ⏳ Create User model (Module 1.2)
3. ⏳ Create Product models
4. ⏳ Create Order models
5. ⏳ Build API endpoints

Ready to proceed with model creation!


Admin access:
username: admin
password: admin
