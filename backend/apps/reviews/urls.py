# backend/apps/reviews/urls.py
"""
Reviews URL Configuration
"""

from django.urls import path
from . import views

app_name = 'reviews'

urlpatterns = [
    # Product reviews
    path('products/<int:product_id>/', views.ProductReviewsView.as_view(), name='product_reviews'),
    path('products/<int:product_id>/summary/', views.ProductRatingsSummaryView.as_view(), name='ratings_summary'),

    # Review operations
    path('create/', views.CreateReviewView.as_view(), name='create_review'),
    path('my-reviews/', views.MyReviewsView.as_view(), name='my_reviews'),
    path('can-review/<int:product_id>/', views.CanReviewView.as_view(), name='can_review'),
    path('<int:pk>/', views.ReviewDetailView.as_view(), name='review_detail'),
    path('<int:pk>/vote/', views.VoteReviewView.as_view(), name='vote_review'),
    path('<int:pk>/report/', views.ReportReviewView.as_view(), name='report_review'),
]