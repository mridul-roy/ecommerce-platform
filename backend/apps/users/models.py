"""
User Models - Custom User, Profile, and Address Management
"""

from django.contrib.auth.models import AbstractBaseUser, BaseUserManager, PermissionsMixin
from django.db import models
from django.utils import timezone
from django.core.validators import RegexValidator


class UserManager(BaseUserManager):
    """
    Custom user manager where email is the unique identifier
    instead of username
    """
    
    def create_user(self, email, password=None, **extra_fields):
        """Create and save a regular user"""
        if not email:
            raise ValueError('The Email field must be set')
        
        email = self.normalize_email(email)
        user = self.model(email=email, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user
    
    def create_superuser(self, email, password=None, **extra_fields):
        """Create and save a superuser"""
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)
        extra_fields.setdefault('is_active', True)
        
        if extra_fields.get('is_staff') is not True:
            raise ValueError('Superuser must have is_staff=True.')
        if extra_fields.get('is_superuser') is not True:
            raise ValueError('Superuser must have is_superuser=True.')
        
        return self.create_user(email, password, **extra_fields)


class User(AbstractBaseUser, PermissionsMixin):
    """
    Custom User Model
    Uses email as the primary identifier instead of username
    """
    
    email = models.EmailField(
        unique=True,
        max_length=255,
        help_text="User's email address (used for login)"
    )
    
    first_name = models.CharField(
        max_length=50,
        blank=True,
        help_text="User's first name"
    )
    
    last_name = models.CharField(
        max_length=50,
        blank=True,
        help_text="User's last name"
    )
    
    phone_regex = RegexValidator(
        regex=r'^\+?1?\d{9,15}$',
        message="Phone number must be entered in the format: '+999999999'. Up to 15 digits allowed."
    )
    phone_number = models.CharField(
        validators=[phone_regex],
        max_length=17,
        blank=True,
        null=True,
        help_text="Contact phone number"
    )
    
    # Status fields
    is_active = models.BooleanField(
        default=True,
        help_text="Designates whether this user should be treated as active."
    )
    
    is_staff = models.BooleanField(
        default=False,
        help_text="Designates whether the user can log into admin site."
    )
    
    is_verified = models.BooleanField(
        default=False,
        help_text="Designates whether the user has verified their email."
    )
    
    # Timestamps
    date_joined = models.DateTimeField(
        default=timezone.now,
        help_text="Date when the user account was created"
    )
    
    last_login = models.DateTimeField(
        null=True,
        blank=True,
        help_text="Last login timestamp"
    )
    
    # User preferences
    newsletter_subscription = models.BooleanField(
        default=False,
        help_text="Whether user wants to receive newsletters"
    )
    
    # Manager
    objects = UserManager()
    
    # Settings for authentication
    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['first_name', 'last_name']
    
    class Meta:
        db_table = 'users'
        verbose_name = 'User'
        verbose_name_plural = 'Users'
        ordering = ['-date_joined']
    
    def __str__(self):
        return self.email
    
    def get_full_name(self):
        """Return the user's full name"""
        return f"{self.first_name} {self.last_name}".strip() or self.email
    
    def get_short_name(self):
        """Return the user's short name"""
        return self.first_name or self.email.split('@')[0]
    
    
    # # In UserAdmin class
    # def save_model(self, request, obj, form, change):
    #     """Custom save that handles profile creation"""
    #     super().save_model(request, obj, form, change)
    #     # Ensure profile exists without creating duplicates
    #     UserProfile.objects.get_or_create(user=obj)
    
    
    


class UserProfile(models.Model):
    """
    Extended User Profile Information
    One-to-One relationship with User
    """
    
    GENDER_CHOICES = [
        ('M', 'Male'),
        ('F', 'Female'),
        ('O', 'Other'),
        ('N', 'Prefer not to say'),
    ]
    
    user = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        related_name='profile',
        help_text="Associated user account"
    )
    
    avatar = models.ImageField(
        upload_to='avatars/%Y/%m/',
        blank=True,
        null=True,
        help_text="User profile picture"
    )
    
    date_of_birth = models.DateField(
        null=True,
        blank=True,
        help_text="User's date of birth"
    )
    
    gender = models.CharField(
        max_length=1,
        choices=GENDER_CHOICES,
        default='N',
        help_text="User's gender"
    )
    
    bio = models.TextField(
        max_length=500,
        blank=True,
        help_text="Short bio or description"
    )
    
    # Preferences
    preferred_language = models.CharField(
        max_length=10,
        default='en',
        help_text="Preferred language code (en, bn, etc.)"
    )
    
    preferred_currency = models.CharField(
        max_length=3,
        default='BDT',
        help_text="Preferred currency code (BDT, USD, etc.)"
    )
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'user_profiles'
        verbose_name = 'User Profile'
        verbose_name_plural = 'User Profiles'
    
    def __str__(self):
        return f"Profile of {self.user.email}"


class Address(models.Model):
    """
    User Address Model
    Users can have multiple addresses (shipping, billing)
    """
    
    ADDRESS_TYPE_CHOICES = [
        ('shipping', 'Shipping Address'),
        ('billing', 'Billing Address'),
        ('both', 'Both'),
    ]
    
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='addresses',
        help_text="User who owns this address"
    )
    
    address_type = models.CharField(
        max_length=10,
        choices=ADDRESS_TYPE_CHOICES,
        default='both',
        help_text="Type of address"
    )
    
    # Address details
    full_name = models.CharField(
        max_length=100,
        help_text="Recipient's full name"
    )
    
    phone_regex = RegexValidator(
        regex=r'^\+?1?\d{9,15}$',
        message="Phone number must be entered in the format: '+999999999'."
    )
    phone_number = models.CharField(
        validators=[phone_regex],
        max_length=17,
        help_text="Contact phone number"
    )
    
    address_line1 = models.CharField(
        max_length=255,
        help_text="Street address, P.O. box, company name, etc."
    )
    
    address_line2 = models.CharField(
        max_length=255,
        blank=True,
        help_text="Apartment, suite, unit, building, floor, etc."
    )
    
    city = models.CharField(
        max_length=100,
        help_text="City or town"
    )
    
    state_province = models.CharField(
        max_length=100,
        blank=True,
        help_text="State, province, or region"
    )
    
    postal_code = models.CharField(
        max_length=20,
        help_text="Postal code or ZIP code"
    )
    
    country = models.CharField(
        max_length=100,
        default='Bangladesh',
        help_text="Country"
    )
    
    # Status
    is_default = models.BooleanField(
        default=False,
        help_text="Default address for this type"
    )
    
    is_active = models.BooleanField(
        default=True,
        help_text="Whether this address is currently active"
    )
    
    # Additional info
    delivery_instructions = models.TextField(
        max_length=500,
        blank=True,
        help_text="Special delivery instructions"
    )
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'addresses'
        verbose_name = 'Address'
        verbose_name_plural = 'Addresses'
        ordering = ['-is_default', '-created_at']
        indexes = [
            models.Index(fields=['user', 'is_default']),
            models.Index(fields=['user', 'address_type']),
        ]
    
    def __str__(self):
        return f"{self.full_name} - {self.city}, {self.country}"
    
    def save(self, *args, **kwargs):
        """
        Override save to ensure only one default address per type per user
        """
        if self.is_default:
            # Set all other addresses of same type to non-default
            Address.objects.filter(
                user=self.user,
                address_type=self.address_type,
                is_default=True
            ).exclude(pk=self.pk).update(is_default=False)
        
        super().save(*args, **kwargs)
    
    def get_full_address(self):
        """Return formatted full address"""
        parts = [
            self.address_line1,
            self.address_line2,
            self.city,
            self.state_province,
            self.postal_code,
            self.country,
        ]
        return ', '.join(filter(None, parts))


class EmailVerification(models.Model):
    """
    Email Verification Token Model
    For verifying user email addresses
    """
    
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='email_verifications'
    )
    
    token = models.CharField(
        max_length=100,
        unique=True,
        help_text="Verification token"
    )
    
    created_at = models.DateTimeField(auto_now_add=True)
    
    expires_at = models.DateTimeField(
        help_text="Token expiration time"
    )
    
    is_used = models.BooleanField(
        default=False,
        help_text="Whether this token has been used"
    )
    
    class Meta:
        db_table = 'email_verifications'
        verbose_name = 'Email Verification'
        verbose_name_plural = 'Email Verifications'
        ordering = ['-created_at']
    
    def __str__(self):
        return f"Verification for {self.user.email}"
    
    def is_valid(self):
        """Check if token is still valid"""
        return not self.is_used and timezone.now() < self.expires_at


class PasswordResetToken(models.Model):
    """
    Password Reset Token Model
    For password reset functionality
    """
    
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='password_reset_tokens'
    )
    
    token = models.CharField(
        max_length=100,
        unique=True,
        help_text="Reset token"
    )
    
    created_at = models.DateTimeField(auto_now_add=True)
    
    expires_at = models.DateTimeField(
        help_text="Token expiration time"
    )
    
    is_used = models.BooleanField(
        default=False,
        help_text="Whether this token has been used"
    )
    
    class Meta:
        db_table = 'password_reset_tokens'
        verbose_name = 'Password Reset Token'
        verbose_name_plural = 'Password Reset Tokens'
        ordering = ['-created_at']
    
    def __str__(self):
        return f"Password reset for {self.user.email}"
    
    def is_valid(self):
        """Check if token is still valid"""
        return not self.is_used and timezone.now() < self.expires_at