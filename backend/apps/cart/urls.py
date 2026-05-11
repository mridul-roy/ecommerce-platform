# backend/apps/cart/urls.py
"""
Cart URL Configuration
"""

from django.urls import path
from . import views

app_name = 'cart'

urlpatterns = [
    # Cart
    path('', views.CartView.as_view(), name='cart'),
    path('add/', views.AddToCartView.as_view(), name='add_to_cart'),
    path('clear/', views.ClearCartView.as_view(), name='clear_cart'),
    path('items/<int:item_id>/', views.UpdateCartItemView.as_view(), name='update_cart_item'),
    path('items/<int:item_id>/remove/', views.RemoveCartItemView.as_view(), name='remove_cart_item'),
    path('items/<int:item_id>/save-for-later/', views.SaveForLaterView.as_view(), name='save_for_later'),

    # Saved for later
    path('saved/', views.SavedForLaterListView.as_view(), name='saved_for_later'),
    path('saved/<int:item_id>/move-to-cart/', views.MoveToCartView.as_view(), name='move_to_cart'),

    # Wishlist
    path('wishlist/', views.WishlistView.as_view(), name='wishlist'),
    path('wishlist/add/', views.AddToWishlistView.as_view(), name='add_to_wishlist'),
    path('wishlist/<int:item_id>/remove/', views.RemoveFromWishlistView.as_view(), name='remove_from_wishlist'),
    path('wishlist/<int:item_id>/move-to-cart/', views.MoveWishlistToCartView.as_view(), name='wishlist_to_cart'),
]