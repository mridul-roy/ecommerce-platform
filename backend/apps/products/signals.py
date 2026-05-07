# # backend/apps/products/signals.py
# """
# Product Signals - WORKING VERSION
# Prevents double-firing in Django admin
# """

# from django.db.models.signals import post_save
# from django.dispatch import receiver
# from django.db import transaction
# from .models import Product, Inventory


# @receiver(post_save, sender=Product)
# def create_product_inventory(sender, instance, created, **kwargs):
#     """
#     Create Inventory only when Product is first created
#     Uses transaction and exists() check to prevent duplicates
#     """
#     # Only run on creation, not updates
#     if not created:
#         return
    
#     # Only create inventory if product tracks inventory
#     if not instance.track_inventory:
#         return
    
#     # Use atomic transaction to prevent race conditions
#     with transaction.atomic():
#         # Double-check inventory doesn't exist
#         if not Inventory.objects.filter(product=instance).exists():
#             Inventory.objects.create(
#                 product=instance,
#                 quantity=0,
#                 low_stock_threshold=10
#             )

pass