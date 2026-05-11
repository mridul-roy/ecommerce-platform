# """
# URL configuration for config project.

# The `urlpatterns` list routes URLs to views. For more information please see:
#     https://docs.djangoproject.com/en/6.0/topics/http/urls/
# Examples:
# Function views
#     1. Add an import:  from my_app import views
#     2. Add a URL to urlpatterns:  path('', views.home, name='home')
# Class-based views
#     1. Add an import:  from other_app.views import Home
#     2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
# Including another URLconf
#     1. Import the include() function: from django.urls import include, path
#     2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
# """
# from django.contrib import admin
# from django.urls import path

# urlpatterns = [
#     path('admin/', admin.site.urls),
# ]

# backend/config/urls.py
"""
Main URL Configuration
All app URLs registered here
"""

from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static

urlpatterns = [
    # Admin
    path('admin/', admin.site.urls),

    # API v1 - Authentication & Users
    path('api/auth/', include('apps.users.urls', namespace='users')),

    # API v1 - Products
    path('api/products/', include('apps.products.urls', namespace='products')),

    # API v1 - Cart
    path('api/cart/', include('apps.cart.urls', namespace='cart')),

    # API v1 - Orders
    path('api/orders/', include('apps.orders.urls', namespace='orders')),

    # API v1 - Payments
    path('api/payments/', include('apps.payments.urls', namespace='payments')),

    # API v1 - Reviews
    path('api/reviews/', include('apps.reviews.urls', namespace='reviews')),
]

# Serve media and static files in development
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
    urlpatterns += static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)