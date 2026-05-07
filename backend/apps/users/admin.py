# backend/apps/users/admin.py
"""
Admin Interface for User Management - FIXED VERSION
No automatic profile creation - manual control only
"""

from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from django.utils.html import format_html
from django.utils.translation import gettext_lazy as _
from .models import User, UserProfile, Address, EmailVerification, PasswordResetToken


class AddressInline(admin.TabularInline):
    """Inline admin for User Addresses"""
    model = Address
    extra = 0
    fields = ('full_name', 'phone_number', 'city', 'address_type', 'is_default', 'is_active')
    readonly_fields = ('created_at',)


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    """
    Custom User Admin Interface
    """
    
    # NO INLINE FOR PROFILE - we'll handle it separately
    inlines = [AddressInline]
    
    list_display = (
        'email', 
        'get_full_name', 
        'phone_number', 
        'is_verified_badge',
        'is_active_badge',
        'is_staff',
        'date_joined'
    )
    
    list_filter = (
        'is_active', 
        'is_staff', 
        'is_superuser', 
        'is_verified',
        'newsletter_subscription',
        'date_joined'
    )
    
    search_fields = ('email', 'first_name', 'last_name', 'phone_number')
    
    ordering = ('-date_joined',)
    
    readonly_fields = ('date_joined', 'last_login')
    
    fieldsets = (
        (None, {
            'fields': ('email', 'password')
        }),
        (_('Personal Info'), {
            'fields': ('first_name', 'last_name', 'phone_number')
        }),
        (_('Permissions'), {
            'fields': ('is_active', 'is_staff', 'is_superuser', 'is_verified', 'groups', 'user_permissions'),
            'classes': ('collapse',)
        }),
        (_('Preferences'), {
            'fields': ('newsletter_subscription',),
        }),
        (_('Important Dates'), {
            'fields': ('last_login', 'date_joined'),
            'classes': ('collapse',)
        }),
    )
    
    add_fieldsets = (
        (None, {
            'classes': ('wide',),
            'fields': ('email', 'first_name', 'last_name', 'password1', 'password2'),
        }),
    )
    
    def save_model(self, request, obj, form, change):
        """
        Custom save - create profile ONLY if it doesn't exist
        """
        # Save the user first
        super().save_model(request, obj, form, change)
        
        # Check if profile exists, create if not
        from .models import UserProfile
        if not UserProfile.objects.filter(user=obj).exists():
            UserProfile.objects.create(user=obj)
            self.message_user(request, f'Profile created for {obj.email}')
    
    def is_verified_badge(self, obj):
        """Display verification status with color"""
        if obj.is_verified:
            return format_html(
                '<span style="color: green; font-weight: bold;">✓ Verified</span>'
            )
        return format_html(
            '<span style="color: orange; font-weight: bold;">⚠ Not Verified</span>'
        )
    is_verified_badge.short_description = 'Email Status'
    
    def is_active_badge(self, obj):
        """Display active status with color"""
        if obj.is_active:
            return format_html(
                '<span style="color: green;">● Active</span>'
            )
        return format_html(
            '<span style="color: red;">● Inactive</span>'
        )
    is_active_badge.short_description = 'Status'
    
    def get_full_name(self, obj):
        """Get user's full name"""
        return obj.get_full_name()
    get_full_name.short_description = 'Name'


@admin.register(UserProfile)
class UserProfileAdmin(admin.ModelAdmin):
    """
    User Profile Admin Interface
    """
    
    list_display = ('user', 'gender', 'date_of_birth', 'preferred_language', 'preferred_currency', 'created_at')
    
    list_filter = ('gender', 'preferred_language', 'preferred_currency')
    
    search_fields = ('user__email', 'user__first_name', 'user__last_name', 'bio')
    
    readonly_fields = ('created_at', 'updated_at', 'logo_preview_large')
    
    fieldsets = (
        (_('User'), {
            'fields': ('user',)
        }),
        (_('Personal Information'), {
            'fields': ('avatar', 'date_of_birth', 'gender', 'bio')
        }),
        (_('Preferences'), {
            'fields': ('preferred_language', 'preferred_currency')
        }),
        (_('Timestamps'), {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    def logo_preview_large(self, obj):
        if obj.avatar:
            return format_html(
                '<img src="{}" width="200" style="object-fit: contain;" />',
                obj.avatar.url
            )
        return "No avatar uploaded"
    logo_preview_large.short_description = 'Avatar Preview'


@admin.register(Address)
class AddressAdmin(admin.ModelAdmin):
    """
    Address Admin Interface
    """
    
    list_display = (
        'full_name',
        'user',
        'city',
        'country',
        'address_type',
        'is_default_badge',
        'is_active',
        'created_at'
    )
    
    list_filter = ('address_type', 'is_default', 'is_active', 'country', 'city')
    
    search_fields = (
        'user__email',
        'full_name',
        'phone_number',
        'address_line1',
        'city',
        'postal_code'
    )
    
    readonly_fields = ('created_at', 'updated_at')
    
    fieldsets = (
        (_('User'), {
            'fields': ('user', 'address_type')
        }),
        (_('Contact Information'), {
            'fields': ('full_name', 'phone_number')
        }),
        (_('Address Details'), {
            'fields': (
                'address_line1',
                'address_line2',
                'city',
                'state_province',
                'postal_code',
                'country'
            )
        }),
        (_('Additional Information'), {
            'fields': ('delivery_instructions',)
        }),
        (_('Status'), {
            'fields': ('is_default', 'is_active')
        }),
        (_('Timestamps'), {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    def is_default_badge(self, obj):
        """Display default status with badge"""
        if obj.is_default:
            return format_html(
                '<span style="background-color: #4CAF50; color: white; padding: 3px 8px; border-radius: 3px; font-size: 11px;">DEFAULT</span>'
            )
        return format_html(
            '<span style="color: #999;">—</span>'
        )
    is_default_badge.short_description = 'Default'


@admin.register(EmailVerification)
class EmailVerificationAdmin(admin.ModelAdmin):
    """
    Email Verification Admin Interface
    """
    
    list_display = ('user', 'token_preview', 'created_at', 'expires_at', 'is_used', 'is_valid_status')
    
    list_filter = ('is_used', 'created_at', 'expires_at')
    
    search_fields = ('user__email', 'token')
    
    readonly_fields = ('created_at', 'is_valid_status')
    
    fieldsets = (
        (_('User'), {
            'fields': ('user',)
        }),
        (_('Token Details'), {
            'fields': ('token', 'created_at', 'expires_at', 'is_used')
        }),
        (_('Status'), {
            'fields': ('is_valid_status',)
        }),
    )
    
    def token_preview(self, obj):
        """Show shortened token"""
        return f"{obj.token[:20]}..." if len(obj.token) > 20 else obj.token
    token_preview.short_description = 'Token'
    
    def is_valid_status(self, obj):
        """Display token validity status"""
        if obj.is_valid():
            return format_html(
                '<span style="color: green; font-weight: bold;">✓ Valid</span>'
            )
        return format_html(
            '<span style="color: red; font-weight: bold;">✗ Invalid/Expired</span>'
        )
    is_valid_status.short_description = 'Valid'


@admin.register(PasswordResetToken)
class PasswordResetTokenAdmin(admin.ModelAdmin):
    """
    Password Reset Token Admin Interface
    """
    
    list_display = ('user', 'token_preview', 'created_at', 'expires_at', 'is_used', 'is_valid_status')
    
    list_filter = ('is_used', 'created_at', 'expires_at')
    
    search_fields = ('user__email', 'token')
    
    readonly_fields = ('created_at', 'is_valid_status')
    
    fieldsets = (
        (_('User'), {
            'fields': ('user',)
        }),
        (_('Token Details'), {
            'fields': ('token', 'created_at', 'expires_at', 'is_used')
        }),
        (_('Status'), {
            'fields': ('is_valid_status',)
        }),
    )
    
    def token_preview(self, obj):
        """Show shortened token"""
        return f"{obj.token[:20]}..." if len(obj.token) > 20 else obj.token
    token_preview.short_description = 'Token'
    
    def is_valid_status(self, obj):
        """Display token validity status"""
        if obj.is_valid():
            return format_html(
                '<span style="color: green; font-weight: bold;">✓ Valid</span>'
            )
        return format_html(
            '<span style="color: red; font-weight: bold;">✗ Invalid/Expired</span>'
        )
    is_valid_status.short_description = 'Valid'


# Customize admin site headers
admin.site.site_header = "E-Commerce Administration"
admin.site.site_title = "E-Commerce Admin"
admin.site.index_title = "Welcome to E-Commerce Platform Admin"