# backend/apps/orders/views.py
"""
Order API Views
Complete order management endpoints
"""

from rest_framework import status, generics, permissions
from rest_framework.response import Response
from rest_framework.views import APIView
from .models import Order, OrderStatusHistory
from .serializers import (
    OrderListSerializer,
    OrderDetailSerializer,
    CreateOrderSerializer,
)


class OrderListView(generics.ListAPIView):
    """
    GET /api/orders/
    Get current user's orders
    """
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = OrderListSerializer

    def get_queryset(self):
        return Order.objects.filter(
            user=self.request.user
        ).prefetch_related('items').order_by('-created_at')

    def list(self, request, *args, **kwargs):
        queryset = self.get_queryset()

        # Filter by status
        status_filter = request.query_params.get('status')
        if status_filter:
            queryset = queryset.filter(status=status_filter)

        page = self.paginate_queryset(queryset)
        if page is not None:
            serializer = self.get_serializer(page, many=True)
            return self.get_paginated_response(serializer.data)

        serializer = self.get_serializer(queryset, many=True)
        return Response({
            'success': True,
            'count': queryset.count(),
            'data': serializer.data
        })


class OrderDetailView(generics.RetrieveAPIView):
    """
    GET /api/orders/<order_number>/
    Get full order details
    """
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = OrderDetailSerializer
    lookup_field = 'order_number'

    def get_queryset(self):
        return Order.objects.filter(
            user=self.request.user
        ).prefetch_related('items', 'status_history')

    def retrieve(self, request, *args, **kwargs):
        instance = self.get_object()
        serializer = self.get_serializer(instance)
        return Response({
            'success': True,
            'data': serializer.data
        })


class CreateOrderView(APIView):
    """
    POST /api/orders/create/
    Create order from cart
    """
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        from apps.cart.models import Cart

        # Get user's cart
        try:
            cart = Cart.objects.get(user=request.user)
        except Cart.DoesNotExist:
            return Response({
                'success': False,
                'message': 'Your cart is empty.'
            }, status=status.HTTP_400_BAD_REQUEST)

        # Check cart has items
        if cart.get_total_items() == 0:
            return Response({
                'success': False,
                'message': 'Your cart is empty.'
            }, status=status.HTTP_400_BAD_REQUEST)

        # Validate and create order
        serializer = CreateOrderSerializer(data=request.data)

        if not serializer.is_valid():
            return Response({
                'success': False,
                'errors': serializer.errors
            }, status=status.HTTP_400_BAD_REQUEST)

        try:
            order = serializer.create_order(request.user, cart)

            return Response({
                'success': True,
                'message': 'Order placed successfully!',
                'data': OrderDetailSerializer(order).data
            }, status=status.HTTP_201_CREATED)

        except Exception as e:
            return Response({
                'success': False,
                'message': str(e)
            }, status=status.HTTP_400_BAD_REQUEST)


class CancelOrderView(APIView):
    """
    POST /api/orders/<order_number>/cancel/
    Cancel an order
    """
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, order_number):
        try:
            order = Order.objects.get(
                order_number=order_number,
                user=request.user
            )
        except Order.DoesNotExist:
            return Response({
                'success': False,
                'message': 'Order not found.'
            }, status=status.HTTP_404_NOT_FOUND)

        if not order.can_be_cancelled():
            return Response({
                'success': False,
                'message': f'Order cannot be cancelled. Current status: {order.get_status_display()}'
            }, status=status.HTTP_400_BAD_REQUEST)

        reason = request.data.get('reason', '')
        order.cancel(reason=reason)

        return Response({
            'success': True,
            'message': 'Order cancelled successfully.',
            'data': OrderDetailSerializer(order).data
        })


class OrderTrackingView(APIView):
    """
    GET /api/orders/<order_number>/track/
    Track order status and history
    """
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, order_number):
        try:
            order = Order.objects.get(
                order_number=order_number,
                user=request.user
            )
        except Order.DoesNotExist:
            return Response({
                'success': False,
                'message': 'Order not found.'
            }, status=status.HTTP_404_NOT_FOUND)

        # Build tracking timeline
        timeline = []

        statuses = [
            ('pending', 'Order Placed', order.created_at),
            ('confirmed', 'Order Confirmed', order.confirmed_at),
            ('processing', 'Processing', None),
            ('shipped', 'Shipped', order.shipped_at),
            ('delivered', 'Delivered', order.delivered_at),
        ]

        status_order = [s[0] for s in statuses]
        current_index = status_order.index(order.status) if order.status in status_order else -1

        for i, (s, label, timestamp) in enumerate(statuses):
            timeline.append({
                'status': s,
                'label': label,
                'timestamp': timestamp,
                'completed': i <= current_index,
                'current': i == current_index,
            })

        return Response({
            'success': True,
            'data': {
                'order_number': order.order_number,
                'status': order.status,
                'status_display': order.get_status_display(),
                'tracking_number': order.tracking_number,
                'tracking_url': order.tracking_url,
                'timeline': timeline,
                'history': [
                    {
                        'status': h.status,
                        'status_display': h.get_status_display(),
                        'notes': h.notes,
                        'created_at': h.created_at
                    }
                    for h in order.status_history.all()
                ]
            }
        })


class AdminOrderListView(generics.ListAPIView):
    """
    GET /api/orders/admin/
    Admin: List all orders with filters
    """
    permission_classes = [permissions.IsAdminUser]
    serializer_class = OrderListSerializer

    def get_queryset(self):
        queryset = Order.objects.all().prefetch_related('items')

        # Filter by status
        status_filter = self.request.query_params.get('status')
        if status_filter:
            queryset = queryset.filter(status=status_filter)

        # Filter by payment status
        payment_status = self.request.query_params.get('payment_status')
        if payment_status:
            queryset = queryset.filter(payment_status=payment_status)

        return queryset.order_by('-created_at')

    def list(self, request, *args, **kwargs):
        queryset = self.filter_queryset(self.get_queryset())
        page = self.paginate_queryset(queryset)

        if page is not None:
            serializer = self.get_serializer(page, many=True)
            return self.get_paginated_response(serializer.data)

        serializer = self.get_serializer(queryset, many=True)
        return Response({
            'success': True,
            'count': queryset.count(),
            'data': serializer.data
        })


class AdminOrderUpdateView(APIView):
    """
    PUT /api/orders/admin/<order_number>/
    Admin: Update order status
    """
    permission_classes = [permissions.IsAdminUser]

    def put(self, request, order_number):
        try:
            order = Order.objects.get(order_number=order_number)
        except Order.DoesNotExist:
            return Response({
                'success': False,
                'message': 'Order not found.'
            }, status=status.HTTP_404_NOT_FOUND)

        new_status = request.data.get('status')
        tracking_number = request.data.get('tracking_number', '')
        tracking_url = request.data.get('tracking_url', '')
        notes = request.data.get('notes', '')

        # Update based on status
        if new_status == 'confirmed':
            order.mark_as_confirmed()
        elif new_status == 'shipped':
            order.mark_as_shipped(tracking_number, tracking_url)
        elif new_status == 'delivered':
            order.mark_as_delivered()
        elif new_status == 'cancelled':
            if order.can_be_cancelled():
                order.cancel(reason=notes)
            else:
                return Response({
                    'success': False,
                    'message': 'Order cannot be cancelled.'
                }, status=status.HTTP_400_BAD_REQUEST)
        else:
            return Response({
                'success': False,
                'message': f'Invalid status: {new_status}'
            }, status=status.HTTP_400_BAD_REQUEST)

        return Response({
            'success': True,
            'message': f'Order status updated to {new_status}.',
            'data': OrderDetailSerializer(order).data
        })


# =====================
# URL Configuration
# =====================

"""
# backend/apps/orders/urls.py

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
"""