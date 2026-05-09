# backend/apps/cart/apps.py
"""
Order App Configuration
"""
 
from django.apps import AppConfig
 
 
class OrderConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'apps.orders'
    verbose_name = 'Orders Management'