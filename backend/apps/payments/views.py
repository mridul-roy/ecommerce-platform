# backend/apps/payments/views.py
"""
Payment API Views
Complete payment processing endpoints
"""

from rest_framework import status, generics, permissions
from rest_framework.response import Response
from rest_framework.views import APIView
from django.conf import settings
from .models import PaymentGateway, Payment, Refund, PaymentMethod
from .serializers import (
    PaymentGatewaySerializer,
    PaymentSerializer,
    PaymentListSerializer,
    InitiatePaymentSerializer,
    RefundRequestSerializer,
    RefundSerializer,
    PaymentMethodSerializer,
)


class PaymentGatewayListView(generics.ListAPIView):
    """
    GET /api/payments/gateways/
    List all active payment gateways
    """
    permission_classes = [permissions.AllowAny]
    serializer_class = PaymentGatewaySerializer

    def get_queryset(self):
        return PaymentGateway.objects.filter(is_active=True)

    def list(self, request, *args, **kwargs):
        queryset = self.get_queryset()
        serializer = self.get_serializer(queryset, many=True)
        return Response({
            'success': True,
            'data': serializer.data
        })


class InitiatePaymentView(APIView):
    """
    POST /api/payments/initiate/
    Initiate a payment for an order
    """
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        serializer = InitiatePaymentSerializer(
            data=request.data,
            context={'request': request}
        )

        if not serializer.is_valid():
            return Response({
                'success': False,
                'errors': serializer.errors
            }, status=status.HTTP_400_BAD_REQUEST)

        order = serializer.validated_data['order']
        gateway_name = serializer.validated_data['gateway_name']
        customer_phone = serializer.validated_data.get('customer_phone', '')

        # Handle Cash on Delivery
        if gateway_name == 'cod':
            return self._handle_cod(order, request)

        # Get gateway
        try:
            gateway = PaymentGateway.objects.get(
                name=gateway_name,
                is_active=True
            )
        except PaymentGateway.DoesNotExist:
            return Response({
                'success': False,
                'message': f'Payment gateway {gateway_name} is not available.'
            }, status=status.HTTP_400_BAD_REQUEST)

        # Create payment record
        payment = Payment.objects.create(
            order=order,
            user=request.user,
            gateway=gateway,
            amount=order.total,
            transaction_fee=gateway.calculate_fee(order.total),
            net_amount=order.total - gateway.calculate_fee(order.total),
            currency='BDT',
            customer_email=request.user.email,
            customer_phone=customer_phone or getattr(request.user, 'phone_number', ''),
            description=f'Payment for Order #{order.order_number}',
            status='pending'
        )

        # Route to appropriate gateway handler
        if gateway_name == 'stripe':
            return self._handle_stripe(payment, order, request)
        elif gateway_name == 'sslcommerz':
            return self._handle_sslcommerz(payment, order, request)
        elif gateway_name == 'bkash':
            return self._handle_bkash(payment, order, request)
        elif gateway_name == 'nagad':
            return self._handle_nagad(payment, order, request)

        return Response({
            'success': False,
            'message': 'Gateway not supported.'
        }, status=status.HTTP_400_BAD_REQUEST)

    def _handle_cod(self, order, request):
        """Handle Cash on Delivery"""
        order.payment_method = 'cod'
        order.payment_status = 'pending'
        order.status = 'confirmed'
        order.save()

        # Create COD payment record
        Payment.objects.create(
            order=order,
            user=request.user,
            amount=order.total,
            net_amount=order.total,
            transaction_fee=0,
            currency='BDT',
            customer_email=request.user.email,
            description=f'COD for Order #{order.order_number}',
            status='pending'
        )

        return Response({
            'success': True,
            'message': 'Order confirmed! Please pay upon delivery.',
            'data': {
                'payment_type': 'cod',
                'order_number': order.order_number,
                'amount': order.total,
            }
        })

    def _handle_stripe(self, payment, order, request):
        """Handle Stripe Payment"""
        try:
            import stripe
            stripe.api_key = settings.STRIPE_SECRET_KEY

            # Create Stripe payment intent
            intent = stripe.PaymentIntent.create(
                amount=int(order.total * 100),  # Stripe uses cents
                currency='usd',  # Change to your currency
                metadata={
                    'order_number': order.order_number,
                    'payment_number': payment.payment_number,
                    'user_id': str(request.user.id),
                }
            )

            # Update payment with Stripe info
            payment.gateway_transaction_id = intent.id
            payment.gateway_response = {'client_secret': intent.client_secret}
            payment.status = 'processing'
            payment.save()

            return Response({
                'success': True,
                'data': {
                    'payment_number': payment.payment_number,
                    'payment_type': 'stripe',
                    'client_secret': intent.client_secret,
                    'amount': order.total,
                    'currency': 'BDT',
                }
            })

        except Exception as e:
            payment.mark_as_failed(str(e))
            return Response({
                'success': False,
                'message': f'Stripe error: {str(e)}'
            }, status=status.HTTP_400_BAD_REQUEST)

    def _handle_sslcommerz(self, payment, order, request):
        """Handle SSLCommerz Payment (Bangladesh)"""
        try:
            # SSLCommerz integration
            sslcommerz_data = {
                'store_id': settings.SSLCOMMERZ_STORE_ID,
                'store_passwd': settings.SSLCOMMERZ_STORE_PASSWORD,
                'total_amount': float(order.total),
                'currency': 'BDT',
                'tran_id': payment.payment_number,
                'success_url': f'{request.build_absolute_uri("/")}/api/payments/sslcommerz/success/',
                'fail_url': f'{request.build_absolute_uri("/")}/api/payments/sslcommerz/fail/',
                'cancel_url': f'{request.build_absolute_uri("/")}/api/payments/sslcommerz/cancel/',
                'ipn_url': f'{request.build_absolute_uri("/")}/api/payments/sslcommerz/ipn/',
                'cus_name': request.user.get_full_name(),
                'cus_email': request.user.email,
                'cus_phone': getattr(request.user, 'phone_number', ''),
                'cus_add1': order.shipping_address_line1,
                'cus_city': order.shipping_city,
                'cus_country': order.shipping_country,
                'shipping_method': 'Courier',
                'product_name': f'Order #{order.order_number}',
                'product_category': 'Gaming Accessories',
                'product_profile': 'general',
            }

            # Make request to SSLCommerz
            import requests

            if getattr(settings, 'SSLCOMMERZ_IS_SANDBOX', True):
                url = 'https://sandbox.sslcommerz.com/gwprocess/v4/api.php'
            else:
                url = 'https://securepay.sslcommerz.com/gwprocess/v4/api.php'

            response = requests.post(url, data=sslcommerz_data)
            response_data = response.json()

            if response_data.get('status') == 'SUCCESS':
                payment.gateway_transaction_id = response_data.get('sessionkey', '')
                payment.gateway_response = response_data
                payment.status = 'processing'
                payment.save()

                return Response({
                    'success': True,
                    'data': {
                        'payment_number': payment.payment_number,
                        'payment_type': 'sslcommerz',
                        'redirect_url': response_data.get('GatewayPageURL'),
                        'amount': order.total,
                    }
                })

            payment.mark_as_failed('SSLCommerz session creation failed')
            return Response({
                'success': False,
                'message': 'Payment initiation failed. Please try again.'
            }, status=status.HTTP_400_BAD_REQUEST)

        except Exception as e:
            payment.mark_as_failed(str(e))
            return Response({
                'success': False,
                'message': str(e)
            }, status=status.HTTP_400_BAD_REQUEST)

    def _handle_bkash(self, payment, order, request):
        """Handle bKash Payment"""
        # bKash integration placeholder
        # Full implementation requires bKash merchant account
        return Response({
            'success': True,
            'data': {
                'payment_number': payment.payment_number,
                'payment_type': 'bkash',
                'amount': order.total,
                'message': 'bKash payment initiated. Follow redirect to complete.',
                # Add bKash payment URL here after getting merchant credentials
            }
        })

    def _handle_nagad(self, payment, order, request):
        """Handle Nagad Payment"""
        # Nagad integration placeholder
        return Response({
            'success': True,
            'data': {
                'payment_number': payment.payment_number,
                'payment_type': 'nagad',
                'amount': order.total,
                'message': 'Nagad payment initiated.',
            }
        })


class PaymentVerifyView(APIView):
    """
    POST /api/payments/verify/
    Verify payment status after completion
    """
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        payment_number = request.data.get('payment_number')

        try:
            payment = Payment.objects.get(
                payment_number=payment_number,
                user=request.user
            )
        except Payment.DoesNotExist:
            return Response({
                'success': False,
                'message': 'Payment not found.'
            }, status=status.HTTP_404_NOT_FOUND)

        return Response({
            'success': True,
            'data': {
                'payment_number': payment.payment_number,
                'status': payment.status,
                'status_display': payment.get_status_display(),
                'amount': payment.amount,
                'order_number': payment.order.order_number,
            }
        })


class SSLCommerzSuccessView(APIView):
    """
    POST /api/payments/sslcommerz/success/
    SSLCommerz success callback
    """
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        tran_id = request.data.get('tran_id')
        val_id = request.data.get('val_id')
        status_msg = request.data.get('status')

        try:
            payment = Payment.objects.get(payment_number=tran_id)
        except Payment.DoesNotExist:
            return Response({'status': 'error'}, status=status.HTTP_404_NOT_FOUND)

        if status_msg == 'VALID':
            payment.gateway_transaction_id = val_id
            payment.gateway_response = dict(request.data)
            payment.mark_as_completed()

            return Response({
                'success': True,
                'message': 'Payment successful!',
                'order_number': payment.order.order_number
            })

        payment.mark_as_failed(f'SSLCommerz status: {status_msg}')
        return Response({
            'success': False,
            'message': 'Payment failed.'
        })


class SSLCommerzFailView(APIView):
    """
    POST /api/payments/sslcommerz/fail/
    SSLCommerz failure callback
    """
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        tran_id = request.data.get('tran_id')

        try:
            payment = Payment.objects.get(payment_number=tran_id)
            payment.mark_as_failed('Payment failed at SSLCommerz')
        except Payment.DoesNotExist:
            pass

        return Response({
            'success': False,
            'message': 'Payment failed. Please try again.'
        })


class SSLCommerzIPNView(APIView):
    """
    POST /api/payments/sslcommerz/ipn/
    SSLCommerz Instant Payment Notification
    """
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        tran_id = request.data.get('tran_id')
        status_msg = request.data.get('status')
        val_id = request.data.get('val_id')

        try:
            payment = Payment.objects.get(payment_number=tran_id)

            if status_msg == 'VALID' and payment.status != 'completed':
                payment.gateway_transaction_id = val_id
                payment.gateway_response = dict(request.data)
                payment.mark_as_completed()

        except Payment.DoesNotExist:
            pass

        return Response({'status': 'received'})


class StripeWebhookView(APIView):
    """
    POST /api/payments/stripe/webhook/
    Stripe webhook handler
    """
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        import stripe

        payload = request.body
        sig_header = request.META.get('HTTP_STRIPE_SIGNATURE')
        webhook_secret = settings.STRIPE_WEBHOOK_SECRET

        try:
            event = stripe.Webhook.construct_event(
                payload, sig_header, webhook_secret
            )
        except ValueError:
            return Response({'error': 'Invalid payload'}, status=400)
        except stripe.error.SignatureVerificationError:
            return Response({'error': 'Invalid signature'}, status=400)

        # Handle payment intent succeeded
        if event['type'] == 'payment_intent.succeeded':
            payment_intent = event['data']['object']
            order_number = payment_intent['metadata'].get('order_number')

            try:
                payment = Payment.objects.get(
                    gateway_transaction_id=payment_intent['id']
                )
                payment.mark_as_completed()
            except Payment.DoesNotExist:
                pass

        return Response({'status': 'received'})


class PaymentListView(generics.ListAPIView):
    """
    GET /api/payments/
    List user's payment history
    """
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = PaymentListSerializer

    def get_queryset(self):
        return Payment.objects.filter(
            user=self.request.user
        ).order_by('-created_at')

    def list(self, request, *args, **kwargs):
        queryset = self.get_queryset()
        serializer = self.get_serializer(queryset, many=True)
        return Response({
            'success': True,
            'count': queryset.count(),
            'data': serializer.data
        })


class PaymentDetailView(generics.RetrieveAPIView):
    """
    GET /api/payments/<payment_number>/
    Get payment details
    """
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = PaymentSerializer
    lookup_field = 'payment_number'

    def get_queryset(self):
        return Payment.objects.filter(user=self.request.user)

    def retrieve(self, request, *args, **kwargs):
        instance = self.get_object()
        serializer = self.get_serializer(instance)
        return Response({
            'success': True,
            'data': serializer.data
        })


class RefundRequestView(APIView):
    """
    POST /api/payments/refund/
    Request a refund
    """
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        serializer = RefundRequestSerializer(
            data=request.data,
            context={'request': request}
        )

        if not serializer.is_valid():
            return Response({
                'success': False,
                'errors': serializer.errors
            }, status=status.HTTP_400_BAD_REQUEST)

        payment = serializer.validated_data['payment']

        refund = Refund.objects.create(
            payment=payment,
            order=payment.order,
            amount=serializer.validated_data['amount'],
            reason=serializer.validated_data['reason'],
            notes=serializer.validated_data.get('notes', ''),
        )

        return Response({
            'success': True,
            'message': 'Refund request submitted. We will process it within 3-5 business days.',
            'data': RefundSerializer(refund).data
        }, status=status.HTTP_201_CREATED)


class PaymentMethodListView(generics.ListAPIView):
    """
    GET /api/payments/methods/
    List user's saved payment methods
    """
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = PaymentMethodSerializer

    def get_queryset(self):
        return PaymentMethod.objects.filter(
            user=self.request.user,
            is_active=True
        )

    def list(self, request, *args, **kwargs):
        queryset = self.get_queryset()
        serializer = self.get_serializer(queryset, many=True)
        return Response({
            'success': True,
            'count': queryset.count(),
            'data': serializer.data
        })


class DeletePaymentMethodView(APIView):
    """
    DELETE /api/payments/methods/<id>/
    Remove saved payment method
    """
    permission_classes = [permissions.IsAuthenticated]

    def delete(self, request, pk):
        try:
            method = PaymentMethod.objects.get(
                pk=pk,
                user=request.user
            )
            method.is_active = False
            method.save()

            return Response({
                'success': True,
                'message': 'Payment method removed.'
            })

        except PaymentMethod.DoesNotExist:
            return Response({
                'success': False,
                'message': 'Payment method not found.'
            }, status=status.HTTP_404_NOT_FOUND)