# backend/apps/payments/urls.py
"""
Payments URL Configuration
"""

from django.urls import path
from . import views

app_name = 'payments'

urlpatterns = [
    # Payment gateways
    path('gateways/', views.PaymentGatewayListView.as_view(), name='gateway_list'),

    # Payment operations
    path('', views.PaymentListView.as_view(), name='payment_list'),
    path('initiate/', views.InitiatePaymentView.as_view(), name='initiate_payment'),
    path('verify/', views.PaymentVerifyView.as_view(), name='verify_payment'),
    path('<str:payment_number>/', views.PaymentDetailView.as_view(), name='payment_detail'),

    # Refunds
    path('refund/', views.RefundRequestView.as_view(), name='refund_request'),

    # Saved payment methods
    path('methods/', views.PaymentMethodListView.as_view(), name='payment_methods'),
    path('methods/<int:pk>/delete/', views.DeletePaymentMethodView.as_view(), name='delete_payment_method'),

    # SSLCommerz callbacks
    path('sslcommerz/success/', views.SSLCommerzSuccessView.as_view(), name='sslcommerz_success'),
    path('sslcommerz/fail/', views.SSLCommerzFailView.as_view(), name='sslcommerz_fail'),
    path('sslcommerz/ipn/', views.SSLCommerzIPNView.as_view(), name='sslcommerz_ipn'),

    # Stripe webhook
    path('stripe/webhook/', views.StripeWebhookView.as_view(), name='stripe_webhook'),
]