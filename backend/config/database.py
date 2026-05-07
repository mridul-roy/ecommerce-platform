# backend/config/database.py
"""
Database Configuration Module
Easy switching between MySQL, PostgreSQL, SQLite
"""

from decouple import config

def get_database_config():
    """
    Returns database configuration based on DB_ENGINE setting
    Supports: mysql, postgresql, sqlite
    """
    
    db_engine = config('DB_ENGINE', default='mysql').lower()
    
    # MySQL Configuration
    if db_engine == 'mysql':
        return {
            'ENGINE': 'django.db.backends.mysql',
            'NAME': config('DB_NAME', default='ecommerce_db'),
            'USER': config('DB_USER', default='root'),
            'PASSWORD': config('DB_PASSWORD', default=''),
            'HOST': config('DB_HOST', default='localhost'),
            'PORT': config('DB_PORT', default='3306'),
            'OPTIONS': {
                'charset': 'utf8mb4',
                'init_command': "SET sql_mode='STRICT_TRANS_TABLES'",
            }
        }
    
    # PostgreSQL Configuration (for future migration)
    elif db_engine == 'postgresql':
        return {
            'ENGINE': 'django.db.backends.postgresql',
            'NAME': config('DB_NAME', default='ecommerce_db'),
            'USER': config('DB_USER', default='postgres'),
            'PASSWORD': config('DB_PASSWORD', default=''),
            'HOST': config('DB_HOST', default='localhost'),
            'PORT': config('DB_PORT', default='5432'),
            'OPTIONS': {
                'connect_timeout': 10,
            }
        }
    
    # SQLite Configuration (for development/testing)
    elif db_engine == 'sqlite':
        import os
        from pathlib import Path
        BASE_DIR = Path(__file__).resolve().parent.parent
        return {
            'ENGINE': 'django.db.backends.sqlite3',
            'NAME': BASE_DIR / 'db.sqlite3',
        }
    
    else:
        raise ValueError(f"Unsupported database engine: {db_engine}")


# Database Connection Pool Settings (optional but recommended)
DATABASE_POOL_CONFIG = {
    'CONN_MAX_AGE': config('DB_CONN_MAX_AGE', default=600, cast=int),  # Connection pooling
}