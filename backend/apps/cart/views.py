# backend/apps/cart/views.py
"""
Cart API Views
Complete shopping cart and wishlist endpoints
"""

from rest_framework import status, permissions
from rest_framework.response import Response
from rest_framework.views import APIView
from .models import Cart, CartItem, Wishlist, SavedForLater
from .serializers import (
    CartSerializer,
    CartItemSerializer,
    AddToCartSerializer,
    UpdateCartItemSerializer,
    WishlistSerializer,
    AddToWishlistSerializer,
    SavedForLaterSerializer,
)


def get_or_create_cart(request):
    """
    Get or create cart for user or session
    Works for both authenticated and guest users
    """
    if request.user.is_authenticated:
        cart, _ = Cart.objects.get_or_create(user=request.user)
    else:
        # Guest cart using session
        session_id = request.session.session_key
        if not session_id:
            request.session.create()
            session_id = request.session.session_key

        cart, _ = Cart.objects.get_or_create(session_id=session_id)

    return cart


class CartView(APIView):
    """
    GET /api/cart/
    Get current user's cart
    """
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        cart = get_or_create_cart(request)
        serializer = CartSerializer(cart)
        return Response({
            'success': True,
            'data': serializer.data
        })


class AddToCartView(APIView):
    """
    POST /api/cart/add/
    Add item to cart
    """
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = AddToCartSerializer(data=request.data)

        if not serializer.is_valid():
            return Response({
                'success': False,
                'errors': serializer.errors
            }, status=status.HTTP_400_BAD_REQUEST)

        cart = get_or_create_cart(request)
        product = serializer.validated_data['product']
        variant = serializer.validated_data.get('variant')
        quantity = serializer.validated_data['quantity']

        # Check if item already in cart
        existing_item = CartItem.objects.filter(
            cart=cart,
            product=product,
            variant=variant
        ).first()

        if existing_item:
            # Update quantity
            new_qty = existing_item.quantity + quantity
            max_qty = existing_item.get_available_quantity()

            if new_qty > max_qty:
                new_qty = max_qty

            existing_item.quantity = new_qty
            existing_item.save()
            cart_item = existing_item
            message = 'Cart updated successfully.'
        else:
            # Add new item
            cart_item = CartItem.objects.create(
                cart=cart,
                product=product,
                variant=variant,
                quantity=quantity
            )
            message = f'{product.name} added to cart!'

        return Response({
            'success': True,
            'message': message,
            'data': {
                'cart': CartSerializer(cart).data,
                'item': CartItemSerializer(cart_item).data
            }
        }, status=status.HTTP_200_OK)


class UpdateCartItemView(APIView):
    """
    PUT /api/cart/items/<id>/
    Update cart item quantity
    """
    permission_classes = [permissions.AllowAny]

    def put(self, request, item_id):
        cart = get_or_create_cart(request)

        try:
            cart_item = CartItem.objects.get(pk=item_id, cart=cart)
        except CartItem.DoesNotExist:
            return Response({
                'success': False,
                'message': 'Cart item not found.'
            }, status=status.HTTP_404_NOT_FOUND)

        serializer = UpdateCartItemSerializer(
            data=request.data,
            context={'cart_item': cart_item}
        )

        if not serializer.is_valid():
            return Response({
                'success': False,
                'errors': serializer.errors
            }, status=status.HTTP_400_BAD_REQUEST)

        cart_item.quantity = serializer.validated_data['quantity']
        cart_item.save()

        return Response({
            'success': True,
            'message': 'Cart updated.',
            'data': CartSerializer(cart).data
        })


class RemoveCartItemView(APIView):
    """
    DELETE /api/cart/items/<id>/
    Remove item from cart
    """
    permission_classes = [permissions.AllowAny]

    def delete(self, request, item_id):
        cart = get_or_create_cart(request)

        try:
            cart_item = CartItem.objects.get(pk=item_id, cart=cart)
            product_name = cart_item.product.name
            cart_item.delete()

            return Response({
                'success': True,
                'message': f'{product_name} removed from cart.',
                'data': CartSerializer(cart).data
            })

        except CartItem.DoesNotExist:
            return Response({
                'success': False,
                'message': 'Cart item not found.'
            }, status=status.HTTP_404_NOT_FOUND)


class ClearCartView(APIView):
    """
    DELETE /api/cart/clear/
    Remove all items from cart
    """
    permission_classes = [permissions.AllowAny]

    def delete(self, request):
        cart = get_or_create_cart(request)
        cart.clear()

        return Response({
            'success': True,
            'message': 'Cart cleared.',
            'data': CartSerializer(cart).data
        })


class SaveForLaterView(APIView):
    """
    POST /api/cart/items/<id>/save-for-later/
    Move item from cart to saved for later
    """
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, item_id):
        cart = get_or_create_cart(request)

        try:
            cart_item = CartItem.objects.get(pk=item_id, cart=cart)
        except CartItem.DoesNotExist:
            return Response({
                'success': False,
                'message': 'Cart item not found.'
            }, status=status.HTTP_404_NOT_FOUND)

        # Check if already saved
        saved_item, created = SavedForLater.objects.get_or_create(
            user=request.user,
            product=cart_item.product,
            variant=cart_item.variant,
            defaults={'quantity': cart_item.quantity}
        )

        if not created:
            saved_item.quantity += cart_item.quantity
            saved_item.save()

        # Remove from cart
        cart_item.delete()

        return Response({
            'success': True,
            'message': 'Item saved for later.',
            'data': CartSerializer(cart).data
        })


class MoveToCartView(APIView):
    """
    POST /api/cart/saved/<id>/move-to-cart/
    Move item from saved back to cart
    """
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, item_id):
        try:
            saved_item = SavedForLater.objects.get(
                pk=item_id,
                user=request.user
            )
        except SavedForLater.DoesNotExist:
            return Response({
                'success': False,
                'message': 'Saved item not found.'
            }, status=status.HTTP_404_NOT_FOUND)

        cart_item = saved_item.move_to_cart()
        cart = get_or_create_cart(request)

        return Response({
            'success': True,
            'message': f'{cart_item.product.name} moved to cart.',
            'data': CartSerializer(cart).data
        })


class SavedForLaterListView(APIView):
    """
    GET /api/cart/saved/
    Get saved for later items
    """
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        saved_items = SavedForLater.objects.filter(
            user=request.user
        ).select_related('product', 'variant')

        serializer = SavedForLaterSerializer(saved_items, many=True)
        return Response({
            'success': True,
            'count': saved_items.count(),
            'data': serializer.data
        })


# =====================
# WISHLIST VIEWS
# =====================

class WishlistView(APIView):
    """
    GET /api/cart/wishlist/
    Get user's wishlist
    """
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        wishlist = Wishlist.objects.filter(
            user=request.user
        ).select_related('product', 'variant')

        serializer = WishlistSerializer(wishlist, many=True)
        return Response({
            'success': True,
            'count': wishlist.count(),
            'data': serializer.data
        })


class AddToWishlistView(APIView):
    """
    POST /api/cart/wishlist/add/
    Add item to wishlist
    """
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        serializer = AddToWishlistSerializer(data=request.data)

        if not serializer.is_valid():
            return Response({
                'success': False,
                'errors': serializer.errors
            }, status=status.HTTP_400_BAD_REQUEST)

        product = serializer.validated_data['product']
        variant = serializer.validated_data.get('variant')
        notes = serializer.validated_data.get('notes', '')

        # Check if already in wishlist
        wishlist_item, created = Wishlist.objects.get_or_create(
            user=request.user,
            product=product,
            variant=variant,
            defaults={'notes': notes}
        )

        if not created:
            return Response({
                'success': False,
                'message': f'{product.name} is already in your wishlist.'
            }, status=status.HTTP_400_BAD_REQUEST)

        return Response({
            'success': True,
            'message': f'{product.name} added to wishlist!',
            'data': WishlistSerializer(wishlist_item).data
        }, status=status.HTTP_201_CREATED)


class RemoveFromWishlistView(APIView):
    """
    DELETE /api/cart/wishlist/<id>/
    Remove item from wishlist
    """
    permission_classes = [permissions.IsAuthenticated]

    def delete(self, request, item_id):
        try:
            wishlist_item = Wishlist.objects.get(
                pk=item_id,
                user=request.user
            )
            product_name = wishlist_item.product.name
            wishlist_item.delete()

            return Response({
                'success': True,
                'message': f'{product_name} removed from wishlist.'
            })

        except Wishlist.DoesNotExist:
            return Response({
                'success': False,
                'message': 'Wishlist item not found.'
            }, status=status.HTTP_404_NOT_FOUND)


class MoveWishlistToCartView(APIView):
    """
    POST /api/cart/wishlist/<id>/move-to-cart/
    Move wishlist item to cart
    """
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, item_id):
        try:
            wishlist_item = Wishlist.objects.get(
                pk=item_id,
                user=request.user
            )
        except Wishlist.DoesNotExist:
            return Response({
                'success': False,
                'message': 'Wishlist item not found.'
            }, status=status.HTTP_404_NOT_FOUND)

        # Check if in stock
        if not wishlist_item.is_in_stock():
            return Response({
                'success': False,
                'message': f'{wishlist_item.product.name} is currently out of stock.'
            }, status=status.HTTP_400_BAD_REQUEST)

        cart_item = wishlist_item.move_to_cart()
        cart = get_or_create_cart(request)

        return Response({
            'success': True,
            'message': f'{cart_item.product.name} moved to cart!',
            'data': CartSerializer(cart).data
        })