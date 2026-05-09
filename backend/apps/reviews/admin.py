# backend/apps/reviews/admin.py
"""
Admin Interface for Review Management
Professional review moderation and management
"""

from django.contrib import admin
from django.utils.html import format_html
from django.utils import timezone
from .models import Review, ReviewImage, ReviewVote, ReviewReport, ProductRatingsSummary


class ReviewImageInline(admin.TabularInline):
    """Inline for Review Images"""
    model = ReviewImage
    extra = 0
    fields = ('image', 'caption', 'display_order')
    readonly_fields = ('created_at',)


class ReviewVoteInline(admin.TabularInline):
    """Inline for Review Votes"""
    model = ReviewVote
    extra = 0
    fields = ('user', 'vote', 'created_at')
    readonly_fields = ('user', 'vote', 'created_at')
    can_delete = False


class ReviewReportInline(admin.TabularInline):
    """Inline for Review Reports"""
    model = ReviewReport
    extra = 0
    fields = ('reported_by', 'reason', 'status', 'created_at')
    readonly_fields = ('reported_by', 'reason', 'status', 'created_at')
    can_delete = False


@admin.register(Review)
class ReviewAdmin(admin.ModelAdmin):
    """Review Admin Interface with moderation tools"""

    inlines = [ReviewImageInline, ReviewVoteInline, ReviewReportInline]

    list_display = (
        'user',
        'product',
        'star_display',
        'title',
        'status_badge',
        'verified_badge',
        'helpfulness_display',
        'created_at'
    )

    list_filter = (
        'status',
        'rating',
        'is_verified_purchase',
        'created_at',
        'product__category'
    )

    search_fields = (
        'user__email',
        'user__first_name',
        'user__last_name',
        'product__name',
        'title',
        'body'
    )

    readonly_fields = (
        'created_at',
        'updated_at',
        'moderated_at',
        'helpful_count',
        'not_helpful_count',
        'star_display',
        'helpfulness_percentage'
    )

    fieldsets = (
        ('Review Information', {
            'fields': (
                'user',
                'product',
                'order',
                'is_verified_purchase'
            )
        }),
        ('Review Content', {
            'fields': ('title', 'body')
        }),
        ('Ratings', {
            'fields': (
                'rating',
                'star_display',
                'quality_rating',
                'value_rating'
            )
        }),
        ('Moderation', {
            'fields': (
                'status',
                'moderation_note',
                'moderated_by',
                'moderated_at'
            )
        }),
        ('Helpfulness', {
            'fields': (
                'helpful_count',
                'not_helpful_count',
                'helpfulness_percentage'
            ),
            'classes': ('collapse',)
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )

    actions = [
        'approve_reviews',
        'reject_reviews',
        'mark_as_spam'
    ]

    date_hierarchy = 'created_at'

    # def star_display(self, obj):
    #     """Display star rating"""
    #     filled = '★' * obj.rating
    #     empty = '☆' * (5 - obj.rating)
    #     return format_html(
    #         '<span style="color: #FFC107; font-size: 16px;">{}</span>'
    #         '<span style="color: #ddd; font-size: 16px;">{}</span>',
    #         filled,
    #         empty
    #     )
    # star_display.short_description = 'Rating'
    
    
    def star_display(self, obj):
        """Display star rating safely"""
        # Fix: Default to 0 if rating is None (e.g., when adding a new review)
        rating_val = obj.rating if obj.rating is not None else 0
        
        filled = '★' * rating_val
        empty = '☆' * (5 - rating_val)
        
        return format_html(
            '<span style="color: #FFC107; font-size: 16px;">{}</span>'
            '<span style="color: #ddd; font-size: 16px;">{}</span>',
            filled,
            empty
        )
    star_display.short_description = 'Rating'

    def status_badge(self, obj):
        """Display status with color"""
        colors = {
            'pending': '#FFC107',
            'approved': '#4CAF50',
            'rejected': '#F44336',
            'spam': '#9E9E9E',
        }
        color = colors.get(obj.status, '#999')
        return format_html(
            '<span style="background: {}; color: white; padding: 3px 8px; '
            'border-radius: 3px; font-size: 11px;">{}</span>',
            color,
            obj.get_status_display()
        )
    status_badge.short_description = 'Status'

    def verified_badge(self, obj):
        """Display verified purchase status"""
        if obj.is_verified_purchase:
            return format_html(
                '<span style="color: green; font-weight: bold;">✓ Verified</span>'
            )
        return format_html('<span style="color: #999;">Unverified</span>')
    verified_badge.short_description = 'Purchase'

    def helpfulness_display(self, obj):
        """Display helpfulness ratio"""
        total = obj.helpful_count + obj.not_helpful_count
        if total == 0:
            return '—'
        pct = obj.get_helpfulness_percentage()
        return format_html(
            '<span style="color: green;">👍 {}</span> / '
            '<span style="color: red;">👎 {}</span><br>'
            '<small>{}% helpful</small>',
            obj.helpful_count,
            obj.not_helpful_count,
            pct
        )
    helpfulness_display.short_description = 'Helpfulness'

    def helpfulness_percentage(self, obj):
        """Get helpfulness percentage for detail view"""
        return f"{obj.get_helpfulness_percentage()}%"
    helpfulness_percentage.short_description = 'Helpfulness %'

    # Moderation Actions
    def approve_reviews(self, request, queryset):
        """Approve selected reviews"""
        count = 0
        for review in queryset.filter(status='pending'):
            review.approve(moderated_by=request.user)
            count += 1
            # Update product ratings summary
            self._update_ratings_summary(review.product)
        self.message_user(request, f'{count} review(s) approved.')
    approve_reviews.short_description = '✓ Approve selected reviews'

    def reject_reviews(self, request, queryset):
        """Reject selected reviews"""
        count = 0
        for review in queryset.filter(status='pending'):
            review.reject(moderated_by=request.user)
            count += 1
        self.message_user(request, f'{count} review(s) rejected.')
    reject_reviews.short_description = '✗ Reject selected reviews'

    def mark_as_spam(self, request, queryset):
        """Mark selected reviews as spam"""
        count = 0
        for review in queryset:
            review.mark_as_spam(moderated_by=request.user)
            count += 1
        self.message_user(request, f'{count} review(s) marked as spam.')
    mark_as_spam.short_description = '⚠ Mark as spam'

    def _update_ratings_summary(self, product):
        """Update product ratings summary after moderation"""
        summary, _ = ProductRatingsSummary.objects.get_or_create(product=product)
        summary.update_summary()


@admin.register(ReviewReport)
class ReviewReportAdmin(admin.ModelAdmin):
    """Review Report Admin Interface"""

    list_display = (
        'review_link',
        'reported_by',
        'reason_badge',
        'status_badge',
        'handled_by',
        'created_at'
    )

    list_filter = ('status', 'reason', 'created_at')

    search_fields = (
        'review__id',
        'reported_by__email',
        'description'
    )

    readonly_fields = ('created_at', 'handled_at')

    fieldsets = (
        ('Report Information', {
            'fields': ('review', 'reported_by', 'reason', 'description')
        }),
        ('Handling', {
            'fields': ('status', 'handled_by', 'handled_at')
        }),
        ('Timestamp', {
            'fields': ('created_at',)
        }),
    )

    actions = ['dismiss_reports', 'take_action']

    def review_link(self, obj):
        """Link to the reported review"""
        from django.urls import reverse
        url = reverse('admin:reviews_review_change', args=[obj.review.id])
        return format_html(
            '<a href="{}">Review #{} - {}</a>',
            url,
            obj.review.id,
            obj.review.product.name[:30]
        )
    review_link.short_description = 'Review'

    def reason_badge(self, obj):
        """Display reason with badge"""
        colors = {
            'spam': '#FF9800',
            'fake': '#F44336',
            'inappropriate': '#9C27B0',
            'offensive': '#E91E63',
            'unrelated': '#2196F3',
            'other': '#9E9E9E',
        }
        color = colors.get(obj.reason, '#999')
        return format_html(
            '<span style="background: {}; color: white; padding: 3px 8px; '
            'border-radius: 3px; font-size: 11px;">{}</span>',
            color,
            obj.get_reason_display()
        )
    reason_badge.short_description = 'Reason'

    def status_badge(self, obj):
        """Display status with color"""
        colors = {
            'pending': '#FFC107',
            'reviewed': '#2196F3',
            'action_taken': '#4CAF50',
            'dismissed': '#9E9E9E',
        }
        color = colors.get(obj.status, '#999')
        return format_html(
            '<span style="background: {}; color: white; padding: 3px 8px; '
            'border-radius: 3px; font-size: 11px;">{}</span>',
            color,
            obj.get_status_display()
        )
    status_badge.short_description = 'Status'

    def dismiss_reports(self, request, queryset):
        """Dismiss selected reports"""
        count = queryset.filter(status='pending').update(
            status='dismissed',
            handled_by=request.user,
            handled_at=timezone.now()
        )
        self.message_user(request, f'{count} report(s) dismissed.')
    dismiss_reports.short_description = 'Dismiss selected reports'

    def take_action(self, request, queryset):
        """Take action on selected reports"""
        count = 0
        for report in queryset.filter(status='pending'):
            # Mark the review as spam
            report.review.mark_as_spam(moderated_by=request.user)
            report.status = 'action_taken'
            report.handled_by = request.user
            report.handled_at = timezone.now()
            report.save()
            count += 1
        self.message_user(request, f'Action taken on {count} report(s).')
    take_action.short_description = 'Take action (mark review as spam)'


@admin.register(ProductRatingsSummary)
class ProductRatingsSummaryAdmin(admin.ModelAdmin):
    """Product Ratings Summary Admin"""

    list_display = (
        'product',
        'star_display',
        'total_reviews',
        'ratings_breakdown',
        'last_updated'
    )

    search_fields = ('product__name',)

    readonly_fields = (
        'average_rating',
        'total_reviews',
        'one_star_count',
        'two_star_count',
        'three_star_count',
        'four_star_count',
        'five_star_count',
        'last_updated'
    )

    fieldsets = (
        ('Product', {
            'fields': ('product',)
        }),
        ('Summary', {
            'fields': ('average_rating', 'total_reviews', 'last_updated')
        }),
        ('Star Distribution', {
            'fields': (
                'five_star_count',
                'four_star_count',
                'three_star_count',
                'two_star_count',
                'one_star_count',
            )
        }),
    )

    actions = ['recalculate_summaries']

    def star_display(self, obj):
        """Display average star rating"""
        rating = float(obj.average_rating)
        filled = int(rating)
        return format_html(
            '<span style="color: #FFC107; font-size: 16px;">{}</span>'
            '<span style="color: #ddd; font-size: 16px;">{}</span>'
            ' <strong>{}</strong>',
            '★' * filled,
            '☆' * (5 - filled),
            obj.average_rating
        )
    star_display.short_description = 'Average Rating'

    def ratings_breakdown(self, obj):
        """Display ratings breakdown"""
        return format_html(
            '5★: {} | 4★: {} | 3★: {} | 2★: {} | 1★: {}',
            obj.five_star_count,
            obj.four_star_count,
            obj.three_star_count,
            obj.two_star_count,
            obj.one_star_count
        )
    ratings_breakdown.short_description = 'Distribution'

    def recalculate_summaries(self, request, queryset):
        """Recalculate all selected summaries"""
        count = 0
        for summary in queryset:
            summary.update_summary()
            count += 1
        self.message_user(request, f'{count} rating summaries recalculated.')
    recalculate_summaries.short_description = 'Recalculate selected summaries'