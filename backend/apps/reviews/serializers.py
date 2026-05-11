# backend/apps/reviews/serializers.py
"""
Review Serializers
Handles data validation and transformation for Review API
"""

from rest_framework import serializers
from apps.users.serializers import UserSerializer
from apps.products.serializers import ProductListSerializer
from .models import Review, ReviewImage, ReviewVote, ReviewReport, ProductRatingsSummary


class ReviewImageSerializer(serializers.ModelSerializer):
    """
    Review Image Serializer
    """
    class Meta:
        model = ReviewImage
        fields = ['id', 'image', 'caption', 'display_order']


class ProductRatingsSummarySerializer(serializers.ModelSerializer):
    """
    Product Ratings Summary Serializer
    """
    five_star_percentage = serializers.SerializerMethodField()
    four_star_percentage = serializers.SerializerMethodField()
    three_star_percentage = serializers.SerializerMethodField()
    two_star_percentage = serializers.SerializerMethodField()
    one_star_percentage = serializers.SerializerMethodField()

    class Meta:
        model = ProductRatingsSummary
        fields = [
            'average_rating',
            'total_reviews',
            'five_star_count',
            'four_star_count',
            'three_star_count',
            'two_star_count',
            'one_star_count',
            'five_star_percentage',
            'four_star_percentage',
            'three_star_percentage',
            'two_star_percentage',
            'one_star_percentage',
            'last_updated',
        ]

    def get_five_star_percentage(self, obj):
        return obj.get_star_percentage(5)

    def get_four_star_percentage(self, obj):
        return obj.get_star_percentage(4)

    def get_three_star_percentage(self, obj):
        return obj.get_star_percentage(3)

    def get_two_star_percentage(self, obj):
        return obj.get_star_percentage(2)

    def get_one_star_percentage(self, obj):
        return obj.get_star_percentage(1)


class ReviewListSerializer(serializers.ModelSerializer):
    """
    Review List Serializer - Lightweight for listings
    """
    user_name = serializers.SerializerMethodField()
    star_display = serializers.SerializerMethodField()
    helpfulness_percentage = serializers.SerializerMethodField()
    images = ReviewImageSerializer(many=True, read_only=True)

    class Meta:
        model = Review
        fields = [
            'id',
            'user_name',
            'title',
            'body',
            'rating',
            'star_display',
            'quality_rating',
            'value_rating',
            'is_verified_purchase',
            'helpful_count',
            'not_helpful_count',
            'helpfulness_percentage',
            'images',
            'created_at',
        ]

    def get_user_name(self, obj):
        """Show partial name for privacy"""
        name = obj.user.get_full_name()
        if name:
            parts = name.split()
            if len(parts) > 1:
                # Show first name and last initial: "John D."
                return f"{parts[0]} {parts[-1][0]}."
            return parts[0]
        # Show partial email
        email = obj.user.email
        username = email.split('@')[0]
        return f"{username[:3]}***"

    def get_star_display(self, obj):
        return obj.get_star_display()

    def get_helpfulness_percentage(self, obj):
        return obj.get_helpfulness_percentage()


class ReviewDetailSerializer(serializers.ModelSerializer):
    """
    Review Detail Serializer - Full review details
    """
    user = UserSerializer(read_only=True)
    images = ReviewImageSerializer(many=True, read_only=True)
    star_display = serializers.SerializerMethodField()
    helpfulness_percentage = serializers.SerializerMethodField()
    user_vote = serializers.SerializerMethodField()

    class Meta:
        model = Review
        fields = [
            'id',
            'user',
            'product',
            'title',
            'body',
            'rating',
            'star_display',
            'quality_rating',
            'value_rating',
            'is_verified_purchase',
            'helpful_count',
            'not_helpful_count',
            'helpfulness_percentage',
            'user_vote',
            'images',
            'created_at',
            'updated_at',
        ]

    def get_star_display(self, obj):
        return obj.get_star_display()

    def get_helpfulness_percentage(self, obj):
        return obj.get_helpfulness_percentage()

    def get_user_vote(self, obj):
        """Get current user's vote on this review"""
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            vote = ReviewVote.objects.filter(
                review=obj,
                user=request.user
            ).first()
            return vote.vote if vote else None
        return None


class CreateReviewSerializer(serializers.ModelSerializer):
    """
    Create Review Serializer
    Validates and creates a new review
    """
    images = serializers.ListField(
        child=serializers.ImageField(),
        required=False,
        max_length=5,
        help_text="Up to 5 images"
    )

    class Meta:
        model = Review
        fields = [
            'product',
            'title',
            'body',
            'rating',
            'quality_rating',
            'value_rating',
            'images',
        ]

    def validate_product(self, value):
        """Check product exists and is active"""
        if not value.is_active:
            raise serializers.ValidationError(
                "This product is no longer available."
            )
        return value

    def validate_rating(self, value):
        """Validate rating is between 1 and 5"""
        if not 1 <= value <= 5:
            raise serializers.ValidationError(
                "Rating must be between 1 and 5."
            )
        return value

    def validate(self, attrs):
        """Check user hasn't already reviewed this product"""
        user = self.context['request'].user
        product = attrs.get('product')

        if Review.objects.filter(user=user, product=product).exists():
            raise serializers.ValidationError({
                'product': 'You have already reviewed this product.'
            })

        return attrs

    def create(self, validated_data):
        """Create review with images"""
        images = validated_data.pop('images', [])
        user = self.context['request'].user

        review = Review.objects.create(
            user=user,
            **validated_data
        )

        # Save images
        for i, image in enumerate(images):
            ReviewImage.objects.create(
                review=review,
                image=image,
                display_order=i
            )

        # Update product ratings summary
        self._update_ratings_summary(review.product)

        return review

    def _update_ratings_summary(self, product):
        """Update product ratings summary"""
        summary, _ = ProductRatingsSummary.objects.get_or_create(
            product=product
        )
        summary.update_summary()


class UpdateReviewSerializer(serializers.ModelSerializer):
    """
    Update Review Serializer
    """
    class Meta:
        model = Review
        fields = [
            'title',
            'body',
            'rating',
            'quality_rating',
            'value_rating',
        ]

    def validate_rating(self, value):
        if not 1 <= value <= 5:
            raise serializers.ValidationError(
                "Rating must be between 1 and 5."
            )
        return value


class VoteReviewSerializer(serializers.Serializer):
    """
    Vote on Review Serializer
    """
    vote = serializers.ChoiceField(
        choices=['helpful', 'not_helpful'],
        required=True
    )


class ReportReviewSerializer(serializers.Serializer):
    """
    Report Review Serializer
    """
    reason = serializers.ChoiceField(
        choices=ReviewReport.REASON_CHOICES,
        required=True
    )
    description = serializers.CharField(
        required=False,
        allow_blank=True,
        max_length=500
    )