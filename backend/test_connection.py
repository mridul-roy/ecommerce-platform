"""
Database Connection Test Script
Run this after setting up your .env file to verify MySQL connection
"""

import os
import sys
from pathlib import Path

# Add backend directory to path
backend_dir = Path(__file__).resolve().parent
sys.path.insert(0, str(backend_dir))

# Load environment variables
from decouple import config

def test_mysql_connection():
    """Test MySQL connection without Django"""
    try:
        import pymysql
        
        connection = pymysql.connect(
            host=config('DB_HOST', default='localhost'),
            user=config('DB_USER', default='root'),
            password=config('DB_PASSWORD'),
            database=config('DB_NAME', default='ecommerce_db'),
            charset='utf8mb4',
            cursorclass=pymysql.cursors.DictCursor
        )
        
        print("✅ MySQL Connection Successful!")
        print(f"📊 Database: {config('DB_NAME')}")
        
        with connection.cursor() as cursor:
            cursor.execute("SELECT VERSION();")
            version = cursor.fetchone()
            print(f"🔧 MySQL Version: {version['VERSION()']}")
            
            cursor.execute("SHOW TABLES;")
            tables = cursor.fetchall()
            print(f"📋 Tables in database: {len(tables)}")
            if tables:
                for table in tables:
                    print(f"   - {list(table.values())[0]}")
            else:
                print("   No tables yet (expected for new setup)")
        
        connection.close()
        print("\n✅ All checks passed! You can now run migrations.")
        return True
        
    except Exception as e:
        print(f"\n❌ Connection Failed!")
        print(f"Error: {str(e)}")
        print("\nTroubleshooting:")
        print("1. Check if MySQL service is running")
        print("2. Verify .env file has correct credentials")
        print("3. Ensure database 'ecommerce_db' exists")
        print("4. Try: pip install pymysql")
        return False


def test_django_connection():
    """Test Django database connection"""
    try:
        os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
        import django
        django.setup()
        
        from django.db import connection
        
        with connection.cursor() as cursor:
            cursor.execute("SELECT DATABASE();")
            db_name = cursor.fetchone()
            print(f"\n✅ Django connected to: {db_name[0]}")
        
        return True
        
    except Exception as e:
        print(f"\n❌ Django connection failed: {str(e)}")
        return False


if __name__ == "__main__":
    print("="*50)
    print("E-COMMERCE DATABASE CONNECTION TEST")
    print("="*50)
    
    # Test 1: Direct MySQL connection
    print("\n[Test 1] Testing direct MySQL connection...")
    mysql_ok = test_mysql_connection()
    
    # Test 2: Django connection
    if mysql_ok:
        print("\n[Test 2] Testing Django ORM connection...")
        test_django_connection()
    
    print("\n" + "="*50)