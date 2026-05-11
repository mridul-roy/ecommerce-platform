# backend/apps/products/urls.py
"""
Product URL Configuration
"""

from django.urls import path
from . import views

app_name = 'products'

urlpatterns = [
    # Public endpoints
    path('', views.ProductListView.as_view(), name='product_list'),
    path('search/', views.SearchView.as_view(), name='product_search'),
    path('featured/', views.FeaturedProductsView.as_view(), name='featured_products'),
    path('new-arrivals/', views.NewArrivalsView.as_view(), name='new_arrivals'),
    path('on-sale/', views.SaleProductsView.as_view(), name='sale_products'),

    # Categories
    path('categories/', views.CategoryListView.as_view(), name='category_list'),
    path('categories/<slug:slug>/', views.CategoryDetailView.as_view(), name='category_detail'),

    # Brands
    path('brands/', views.BrandListView.as_view(), name='brand_list'),

    # Product detail (must be last to avoid conflicts)
    path('<slug:slug>/', views.ProductDetailView.as_view(), name='product_detail'),

    # Admin endpoints
    path('admin/products/', views.ProductAdminView.as_view(), name='product_admin_list'),
    path('admin/products/<slug:slug>/', views.ProductAdminDetailView.as_view(), name='product_admin_detail'),
]