# # backend/apps/users/signals.py
# """
# User Signals - WORKING VERSION
# Prevents double-firing in Django admin
# """

# from django.db.models.signals import post_save
# from django.dispatch import receiver
# from django.db import transaction
# from .models import User, UserProfile


# @receiver(post_save, sender=User)
# def create_user_profile(sender, instance, created, **kwargs):
#     """
#     Create UserProfile only when User is first created
#     Uses transaction and exists() check to prevent duplicates
#     """
#     # Only run on creation, not updates
#     if not created:
#         return
    
#     # Use atomic transaction to prevent race conditions
#     with transaction.atomic():
#         # Double-check profile doesn't exist
#         if not UserProfile.objects.filter(user=instance).exists():
#             UserProfile.objects.create(user=instance)

pass