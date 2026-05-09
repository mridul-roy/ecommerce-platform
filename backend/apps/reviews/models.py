# backend/apps/reviews/models.py
"""
Review and Rating Models
Complete review system with ratings, comments and moderation
"""

from django.db import models
from django.core.validators import MinValueValidator, MaxValueValidator
from django.utils import timezone
from apps.users.models import User
from apps.products.models import Product
from apps.orders.models import Order, OrderItem


class Review(models.Model):
    """
    Product Review Model
    Verified purchase reviews with ratings
    """

    STATUS_CHOICES = [
        ('pending', 'Pending Moderation'),
        ('approved', 'Approved'),
        ('rejected', 'Rejected'),
        ('spam', 'Marked as Spam'),
    ]

    # Relationships
    product = models.ForeignKey(
        Product,
        on_delete=models.CASCADE,
        related_name='reviews',
        help_text="Product being reviewed"
    )

    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='reviews',
        help_text="User who wrote the review"
    )

    order = models.ForeignKey(
        Order,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='reviews',
        help_text="Order from which this review came (verified purchase)"
    )

    # Review Content
    title = models.CharField(
        max_length=200,
        help_text="Review title/headline"
    )

    body = models.TextField(
        help_text="Detailed review content"
    )

    # Rating (1-5 stars)
    rating = models.PositiveSmallIntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(5)],
        help_text="Rating from 1 to 5 stars"
    )

    # Sub-ratings (optional)
    quality_rating = models.PositiveSmallIntegerField(
        null=True,
        blank=True,
        validators=[MinValueValidator(1), MaxValueValidator(5)],
        help_text="Quality rating"
    )

    value_rating = models.PositiveSmallIntegerField(
        null=True,
        blank=True,
        validators=[MinValueValidator(1), MaxValueValidator(5)],
        help_text="Value for money rating"
    )

    # Verification
    is_verified_purchase = models.BooleanField(
        default=False,
        help_text="Whether reviewer purchased this product"
    )

    # Moderation
    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='pending',
        db_index=True,
        help_text="Review moderation status"
    )

    moderation_note = models.TextField(
        blank=True,
        help_text="Internal note about moderation decision"
    )

    moderated_by = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='moderated_reviews',
        help_text="Admin who moderated this review"
    )

    moderated_at = models.DateTimeField(
        null=True,
        blank=True,
        help_text="When review was moderated"
    )

    # Helpfulness
    helpful_count = models.PositiveIntegerField(
        default=0,
        help_text="Number of users who found this helpful"
    )

    not_helpful_count = models.PositiveIntegerField(
        default=0,
        help_text="Number of users who found this not helpful"
    )

    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'reviews'
        verbose_name = 'Review'
        verbose_name_plural = 'Reviews'
        ordering = ['-created_at']
        # One review per user per product
        unique_together = [['user', 'product']]
        indexes = [
            models.Index(fields=['product', 'status', '-created_at']),
            models.Index(fields=['user', '-created_at']),
            models.Index(fields=['status', '-created_at']),
            models.Index(fields=['rating']),
        ]

    # def __str__(self):
    #     return f"{self.user.email} - {self.product.name} ({self.rating}★)"
    
    
    # backend/apps/reviews/models.py

    def __str__(self):
        # Fix: Safely handle None values for new/unsaved reviews
        user_email = self.user.email if self.user else "New Reviewer"
        product_name = self.product.name if self.product else "New Product"
        rating_val = self.rating if self.rating is not None else 0
        
        return f"{user_email} - {product_name} ({rating_val}★)"


    def save(self, *args, **kwargs):
        """Check if this is a verified purchase"""
        if not self.is_verified_purchase and self.order:
            # Check if user purchased this product
            has_purchased = OrderItem.objects.filter(
                order__user=self.user,
                product=self.product,
                order__status='delivered'
            ).exists()
            self.is_verified_purchase = has_purchased

        super().save(*args, **kwargs)

    def approve(self, moderated_by=None):
        """Approve the review"""
        self.status = 'approved'
        self.moderated_by = moderated_by
        self.moderated_at = timezone.now()
        self.save()

    def reject(self, reason='', moderated_by=None):
        """Reject the review"""
        self.status = 'rejected'
        self.moderation_note = reason
        self.moderated_by = moderated_by
        self.moderated_at = timezone.now()
        self.save()

    def mark_as_spam(self, moderated_by=None):
        """Mark review as spam"""
        self.status = 'spam'
        self.moderated_by = moderated_by
        self.moderated_at = timezone.now()
        self.save()

    def get_helpfulness_percentage(self):
        """Calculate helpfulness percentage"""
        total = self.helpful_count + self.not_helpful_count
        if total == 0:
            return 0
        return round((self.helpful_count / total) * 100)

    def get_star_display(self):
        """Get star display string"""
        return '★' * self.rating + '☆' * (5 - self.rating)


class ReviewImage(models.Model):
    """
    Review Image Model
    Images attached to reviews
    """

    review = models.ForeignKey(
        Review,
        on_delete=models.CASCADE,
        related_name='images',
        help_text="Review this image belongs to"
    )

    image = models.ImageField(
        upload_to='reviews/%Y/%m/',
        help_text="Review image"
    )

    caption = models.CharField(
        max_length=200,
        blank=True,
        help_text="Image caption"
    )

    display_order = models.PositiveIntegerField(
        default=0,
        help_text="Display order"
    )

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'review_images'
        verbose_name = 'Review Image'
        verbose_name_plural = 'Review Images'
        ordering = ['display_order', 'created_at']

    def __str__(self):
        return f"Image for review by {self.review.user.email}"


class ReviewVote(models.Model):
    """
    Review Vote Model
    Track helpful/not helpful votes on reviews
    """

    VOTE_CHOICES = [
        ('helpful', 'Helpful'),
        ('not_helpful', 'Not Helpful'),
    ]

    review = models.ForeignKey(
        Review,
        on_delete=models.CASCADE,
        related_name='votes',
        help_text="Review being voted on"
    )

    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='review_votes',
        help_text="User who voted"
    )

    vote = models.CharField(
        max_length=15,
        choices=VOTE_CHOICES,
        help_text="Vote type"
    )

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'review_votes'
        verbose_name = 'Review Vote'
        verbose_name_plural = 'Review Votes'
        # One vote per user per review
        unique_together = [['review', 'user']]
        indexes = [
            models.Index(fields=['review', 'vote']),
        ]

    def __str__(self):
        return f"{self.user.email} - {self.vote} on review #{self.review.id}"

    def save(self, *args, **kwargs):
        """Update helpful counts on review when vote is saved"""
        # Get old vote if exists
        try:
            old_vote = ReviewVote.objects.get(review=self.review, user=self.user)
            old_vote_value = old_vote.vote
        except ReviewVote.DoesNotExist:
            old_vote_value = None

        super().save(*args, **kwargs)

        # Update review counts
        self._update_review_counts(old_vote_value)

    def _update_review_counts(self, old_vote=None):
        """Update helpful/not helpful counts on review"""
        review = self.review

        # Remove old vote count
        if old_vote == 'helpful':
            review.helpful_count = max(0, review.helpful_count - 1)
        elif old_vote == 'not_helpful':
            review.not_helpful_count = max(0, review.not_helpful_count - 1)

        # Add new vote count
        if self.vote == 'helpful':
            review.helpful_count += 1
        elif self.vote == 'not_helpful':
            review.not_helpful_count += 1

        review.save(update_fields=['helpful_count', 'not_helpful_count'])


class ReviewReport(models.Model):
    """
    Review Report Model
    Allow users to report inappropriate reviews
    """

    REASON_CHOICES = [
        ('spam', 'Spam'),
        ('fake', 'Fake Review'),
        ('inappropriate', 'Inappropriate Content'),
        ('offensive', 'Offensive Language'),
        ('unrelated', 'Not Related to Product'),
        ('other', 'Other'),
    ]

    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('reviewed', 'Reviewed'),
        ('action_taken', 'Action Taken'),
        ('dismissed', 'Dismissed'),
    ]

    review = models.ForeignKey(
        Review,
        on_delete=models.CASCADE,
        related_name='reports',
        help_text="Review being reported"
    )

    reported_by = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='review_reports',
        help_text="User who reported"
    )

    reason = models.CharField(
        max_length=20,
        choices=REASON_CHOICES,
        help_text="Reason for reporting"
    )

    description = models.TextField(
        max_length=500,
        blank=True,
        help_text="Additional details about the report"
    )

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='pending',
        help_text="Report status"
    )

    handled_by = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='handled_reports',
        help_text="Admin who handled this report"
    )

    handled_at = models.DateTimeField(
        null=True,
        blank=True,
        help_text="When report was handled"
    )

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'review_reports'
        verbose_name = 'Review Report'
        verbose_name_plural = 'Review Reports'
        ordering = ['-created_at']
        # One report per user per review
        unique_together = [['review', 'reported_by']]

    def __str__(self):
        return f"Report on review #{self.review.id} by {self.reported_by.email}"


class ProductRatingsSummary(models.Model):
    """
    Product Ratings Summary Model
    Pre-calculated rating statistics per product
    Saves database queries on product listing pages
    """

    product = models.OneToOneField(
        Product,
        on_delete=models.CASCADE,
        related_name='ratings_summary',
        help_text="Product this summary belongs to"
    )

    average_rating = models.DecimalField(
        max_digits=3,
        decimal_places=2,
        default=0,
        help_text="Average rating (0-5)"
    )

    total_reviews = models.PositiveIntegerField(
        default=0,
        help_text="Total number of approved reviews"
    )

    # Star distribution
    one_star_count = models.PositiveIntegerField(default=0)
    two_star_count = models.PositiveIntegerField(default=0)
    three_star_count = models.PositiveIntegerField(default=0)
    four_star_count = models.PositiveIntegerField(default=0)
    five_star_count = models.PositiveIntegerField(default=0)

    last_updated = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'product_ratings_summary'
        verbose_name = 'Product Ratings Summary'
        verbose_name_plural = 'Product Ratings Summaries'

    def __str__(self):
        return f"{self.product.name} - {self.average_rating}★ ({self.total_reviews} reviews)"

    def update_summary(self):
        """Recalculate all rating statistics"""
        from django.db.models import Avg, Count

        approved_reviews = Review.objects.filter(
            product=self.product,
            status='approved'
        )

        # Calculate average and total
        stats = approved_reviews.aggregate(
            avg=Avg('rating'),
            total=Count('id')
        )

        self.average_rating = round(stats['avg'] or 0, 2)
        self.total_reviews = stats['total'] or 0

        # Calculate star distribution
        for star in range(1, 6):
            count = approved_reviews.filter(rating=star).count()
            setattr(self, f'{self._star_field(star)}_star_count', count)

        self.save()

    @staticmethod
    def _star_field(star):
        """Convert star number to field name"""
        mapping = {1: 'one', 2: 'two', 3: 'three', 4: 'four', 5: 'five'}
        return mapping.get(star, 'one')

    def get_star_percentage(self, star):
        """Get percentage for a specific star rating"""
        if self.total_reviews == 0:
            return 0
        count = getattr(self, f'{self._star_field(star)}_star_count', 0)
        return round((count / self.total_reviews) * 100)