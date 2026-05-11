# backend/apps/orders/urls.py
"""
Orders URL Configuration
"""

from django.urls import path
from . import views

app_name = 'orders'

urlpatterns = [
    # Customer endpoints
    path('', views.OrderListView.as_view(), name='order_list'),
    path('create/', views.CreateOrderView.as_view(), name='create_order'),
    path('<str:order_number>/', views.OrderDetailView.as_view(), name='order_detail'),
    path('<str:order_number>/cancel/', views.CancelOrderView.as_view(), name='cancel_order'),
    path('<str:order_number>/track/', views.OrderTrackingView.as_view(), name='track_order'),

    # Admin endpoints
    path('admin/list/', views.AdminOrderListView.as_view(), name='admin_order_list'),
    path('admin/<str:order_number>/', views.AdminOrderUpdateView.as_view(), name='admin_order_update'),
]