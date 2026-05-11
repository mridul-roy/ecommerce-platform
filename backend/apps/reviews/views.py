# backend/apps/reviews/views.py
"""
Review API Views
Complete review and rating endpoints
"""

from rest_framework import status, generics, permissions, filters
from rest_framework.response import Response
from rest_framework.views import APIView
from django_filters.rest_framework import DjangoFilterBackend
from .models import Review, ReviewVote, ReviewReport, ProductRatingsSummary
from .serializers import (
    ReviewListSerializer,
    ReviewDetailSerializer,
    CreateReviewSerializer,
    UpdateReviewSerializer,
    VoteReviewSerializer,
    ReportReviewSerializer,
    ProductRatingsSummarySerializer,
)


class ProductReviewsView(generics.ListAPIView):
    """
    GET /api/reviews/products/<product_id>/
    Get all approved reviews for a product
    """
    permission_classes = [permissions.AllowAny]
    serializer_class = ReviewListSerializer
    filter_backends = [filters.OrderingFilter]
    ordering_fields = ['created_at', 'rating', 'helpful_count']
    ordering = ['-created_at']

    def get_queryset(self):
        product_id = self.kwargs.get('product_id')
        return Review.objects.filter(
            product_id=product_id,
            status='approved'
        ).prefetch_related('images')

    def list(self, request, *args, **kwargs):
        product_id = self.kwargs.get('product_id')
        queryset = self.filter_queryset(self.get_queryset())

        # Filter by rating
        rating = request.query_params.get('rating')
        if rating:
            queryset = queryset.filter(rating=rating)

        # Filter verified only
        verified_only = request.query_params.get('verified_only')
        if verified_only == 'true':
            queryset = queryset.filter(is_verified_purchase=True)

        # Get ratings summary
        try:
            summary = ProductRatingsSummary.objects.get(product_id=product_id)
            summary_data = ProductRatingsSummarySerializer(summary).data
        except ProductRatingsSummary.DoesNotExist:
            summary_data = None

        page = self.paginate_queryset(queryset)
        if page is not None:
            serializer = self.get_serializer(page, many=True)
            response = self.get_paginated_response(serializer.data)
            response.data['ratings_summary'] = summary_data
            return response

        serializer = self.get_serializer(queryset, many=True)
        return Response({
            'success': True,
            'count': queryset.count(),
            'ratings_summary': summary_data,
            'data': serializer.data
        })


class ProductRatingsSummaryView(APIView):
    """
    GET /api/reviews/products/<product_id>/summary/
    Get ratings summary for a product
    """
    permission_classes = [permissions.AllowAny]

    def get(self, request, product_id):
        try:
            summary = ProductRatingsSummary.objects.get(
                product_id=product_id
            )
            serializer = ProductRatingsSummarySerializer(summary)
            return Response({
                'success': True,
                'data': serializer.data
            })
        except ProductRatingsSummary.DoesNotExist:
            return Response({
                'success': True,
                'data': {
                    'average_rating': 0,
                    'total_reviews': 0,
                    'five_star_count': 0,
                    'four_star_count': 0,
                    'three_star_count': 0,
                    'two_star_count': 0,
                    'one_star_count': 0,
                }
            })


class CreateReviewView(APIView):
    """
    POST /api/reviews/create/
    Create a new product review
    """
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        serializer = CreateReviewSerializer(
            data=request.data,
            context={'request': request}
        )

        if not serializer.is_valid():
            return Response({
                'success': False,
                'errors': serializer.errors
            }, status=status.HTTP_400_BAD_REQUEST)

        review = serializer.save()

        return Response({
            'success': True,
            'message': 'Review submitted successfully! It will be published after moderation.',
            'data': ReviewListSerializer(review).data
        }, status=status.HTTP_201_CREATED)


class ReviewDetailView(generics.RetrieveUpdateDestroyAPIView):
    """
    GET    /api/reviews/<id>/  - Get review detail
    PUT    /api/reviews/<id>/  - Update review (owner only)
    DELETE /api/reviews/<id>/  - Delete review (owner only)
    """
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]

    def get_serializer_class(self):
        if self.request.method in ['PUT', 'PATCH']:
            return UpdateReviewSerializer
        return ReviewDetailSerializer

    def get_queryset(self):
        return Review.objects.filter(
            status='approved'
        ).prefetch_related('images', 'votes')

    def retrieve(self, request, *args, **kwargs):
        instance = self.get_object()
        serializer = ReviewDetailSerializer(
            instance,
            context={'request': request}
        )
        return Response({
            'success': True,
            'data': serializer.data
        })

    def update(self, request, *args, **kwargs):
        instance = self.get_object()

        # Only owner can update
        if instance.user != request.user:
            return Response({
                'success': False,
                'message': 'You can only edit your own reviews.'
            }, status=status.HTTP_403_FORBIDDEN)

        serializer = UpdateReviewSerializer(
            instance,
            data=request.data,
            partial=True
        )

        if serializer.is_valid():
            review = serializer.save()
            # Reset to pending after edit
            review.status = 'pending'
            review.save()

            return Response({
                'success': True,
                'message': 'Review updated. It will be published after moderation.',
                'data': ReviewListSerializer(review).data
            })

        return Response({
            'success': False,
            'errors': serializer.errors
        }, status=status.HTTP_400_BAD_REQUEST)

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()

        # Only owner or admin can delete
        if instance.user != request.user and not request.user.is_staff:
            return Response({
                'success': False,
                'message': 'You can only delete your own reviews.'
            }, status=status.HTTP_403_FORBIDDEN)

        instance.delete()

        return Response({
            'success': True,
            'message': 'Review deleted successfully.'
        })


class MyReviewsView(generics.ListAPIView):
    """
    GET /api/reviews/my-reviews/
    Get current user's reviews
    """
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = ReviewListSerializer

    def get_queryset(self):
        return Review.objects.filter(
            user=self.request.user
        ).prefetch_related('images').order_by('-created_at')

    def list(self, request, *args, **kwargs):
        queryset = self.get_queryset()
        serializer = self.get_serializer(queryset, many=True)
        return Response({
            'success': True,
            'count': queryset.count(),
            'data': serializer.data
        })


class VoteReviewView(APIView):
    """
    POST /api/reviews/<id>/vote/
    Vote helpful or not helpful on a review
    """
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, pk):
        try:
            review = Review.objects.get(pk=pk, status='approved')
        except Review.DoesNotExist:
            return Response({
                'success': False,
                'message': 'Review not found.'
            }, status=status.HTTP_404_NOT_FOUND)

        # Cannot vote on own review
        if review.user == request.user:
            return Response({
                'success': False,
                'message': 'You cannot vote on your own review.'
            }, status=status.HTTP_400_BAD_REQUEST)

        serializer = VoteReviewSerializer(data=request.data)
        if not serializer.is_valid():
            return Response({
                'success': False,
                'errors': serializer.errors
            }, status=status.HTTP_400_BAD_REQUEST)

        vote_type = serializer.validated_data['vote']

        # Check if already voted
        existing_vote = ReviewVote.objects.filter(
            review=review,
            user=request.user
        ).first()

        if existing_vote:
            if existing_vote.vote == vote_type:
                # Remove vote (toggle off)
                existing_vote.delete()

                # Update counts
                if vote_type == 'helpful':
                    review.helpful_count = max(0, review.helpful_count - 1)
                else:
                    review.not_helpful_count = max(0, review.not_helpful_count - 1)
                review.save()

                return Response({
                    'success': True,
                    'message': 'Vote removed.',
                    'data': {
                        'helpful_count': review.helpful_count,
                        'not_helpful_count': review.not_helpful_count,
                        'user_vote': None
                    }
                })
            else:
                # Change vote
                existing_vote.vote = vote_type
                existing_vote.save()
        else:
            # New vote
            ReviewVote.objects.create(
                review=review,
                user=request.user,
                vote=vote_type
            )

        # Refresh from db
        review.refresh_from_db()

        return Response({
            'success': True,
            'message': f'Marked as {vote_type.replace("_", " ")}.',
            'data': {
                'helpful_count': review.helpful_count,
                'not_helpful_count': review.not_helpful_count,
                'user_vote': vote_type
            }
        })


class ReportReviewView(APIView):
    """
    POST /api/reviews/<id>/report/
    Report an inappropriate review
    """
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, pk):
        try:
            review = Review.objects.get(pk=pk, status='approved')
        except Review.DoesNotExist:
            return Response({
                'success': False,
                'message': 'Review not found.'
            }, status=status.HTTP_404_NOT_FOUND)

        # Cannot report own review
        if review.user == request.user:
            return Response({
                'success': False,
                'message': 'You cannot report your own review.'
            }, status=status.HTTP_400_BAD_REQUEST)

        # Check if already reported
        if ReviewReport.objects.filter(
            review=review,
            reported_by=request.user
        ).exists():
            return Response({
                'success': False,
                'message': 'You have already reported this review.'
            }, status=status.HTTP_400_BAD_REQUEST)

        serializer = ReportReviewSerializer(data=request.data)
        if not serializer.is_valid():
            return Response({
                'success': False,
                'errors': serializer.errors
            }, status=status.HTTP_400_BAD_REQUEST)

        ReviewReport.objects.create(
            review=review,
            reported_by=request.user,
            reason=serializer.validated_data['reason'],
            description=serializer.validated_data.get('description', '')
        )

        return Response({
            'success': True,
            'message': 'Review reported. Our team will review it shortly.'
        }, status=status.HTTP_201_CREATED)


class CanReviewView(APIView):
    """
    GET /api/reviews/can-review/<product_id>/
    Check if user can review a product
    """
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, product_id):
        from apps.orders.models import OrderItem
        from apps.products.models import Product

        # Check product exists
        try:
            product = Product.objects.get(pk=product_id, is_active=True)
        except Product.DoesNotExist:
            return Response({
                'success': False,
                'message': 'Product not found.'
            }, status=status.HTTP_404_NOT_FOUND)

        # Check if already reviewed
        already_reviewed = Review.objects.filter(
            user=request.user,
            product=product
        ).exists()

        if already_reviewed:
            return Response({
                'success': True,
                'can_review': False,
                'reason': 'You have already reviewed this product.',
                'existing_review': ReviewListSerializer(
                    Review.objects.get(user=request.user, product=product)
                ).data
            })

        # Check if purchased
        has_purchased = OrderItem.objects.filter(
            order__user=request.user,
            product=product,
            order__status='delivered'
        ).exists()

        return Response({
            'success': True,
            'can_review': True,
            'is_verified_purchase': has_purchased,
            'message': 'You can review this product.' + (
                ' (Verified Purchase)' if has_purchased else ''
            )
        })