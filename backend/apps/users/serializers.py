# backend/apps/users/serializers.py
"""
User Serializers
Handles data validation and transformation for User API
"""

from django.contrib.auth import authenticate
from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers
from rest_framework_simplejwt.tokens import RefreshToken
from .models import User, UserProfile, Address


class RegisterSerializer(serializers.ModelSerializer):
    """
    User Registration Serializer
    Validates and creates new user accounts
    """

    password = serializers.CharField(
        write_only=True,
        required=True,
        validators=[validate_password],
        style={'input_type': 'password'}
    )

    password_confirm = serializers.CharField(
        write_only=True,
        required=True,
        style={'input_type': 'password'}
    )

    class Meta:
        model = User
        fields = [
            'email',
            'first_name',
            'last_name',
            'phone_number',
            'password',
            'password_confirm'
        ]
        extra_kwargs = {
            'first_name': {'required': True},
            'last_name': {'required': True},
            'email': {'required': True},
        }

    def validate_email(self, value):
        """Check email is unique"""
        if User.objects.filter(email=value.lower()).exists():
            raise serializers.ValidationError(
                "An account with this email already exists."
            )
        return value.lower()

    def validate(self, attrs):
        """Check passwords match"""
        if attrs['password'] != attrs['password_confirm']:
            raise serializers.ValidationError({
                "password": "Passwords do not match."
            })
        return attrs

    def create(self, validated_data):
        """Create new user"""
        # Remove password_confirm before creating
        validated_data.pop('password_confirm')

        # Create user
        user = User.objects.create_user(
            email=validated_data['email'],
            password=validated_data['password'],
            first_name=validated_data.get('first_name', ''),
            last_name=validated_data.get('last_name', ''),
            phone_number=validated_data.get('phone_number', '')
        )

        return user


class LoginSerializer(serializers.Serializer):
    """
    User Login Serializer
    Validates credentials and returns tokens
    """

    email = serializers.EmailField(required=True)
    password = serializers.CharField(
        required=True,
        write_only=True,
        style={'input_type': 'password'}
    )

    def validate(self, attrs):
        """Validate credentials"""
        email = attrs.get('email', '').lower()
        password = attrs.get('password', '')

        # Check user exists
        try:
            user = User.objects.get(email=email)
        except User.DoesNotExist:
            raise serializers.ValidationError({
                "email": "No account found with this email."
            })

        # Check password
        if not user.check_password(password):
            raise serializers.ValidationError({
                "password": "Incorrect password."
            })

        # Check account is active
        if not user.is_active:
            raise serializers.ValidationError({
                "email": "This account has been deactivated."
            })

        attrs['user'] = user
        return attrs


class UserProfileSerializer(serializers.ModelSerializer):
    """
    User Profile Serializer
    """

    class Meta:
        model = UserProfile
        fields = [
            'avatar',
            'date_of_birth',
            'gender',
            'bio',
            'preferred_language',
            'preferred_currency',
            'created_at',
            'updated_at'
        ]
        read_only_fields = ['created_at', 'updated_at']


class UserSerializer(serializers.ModelSerializer):
    """
    User Serializer
    Returns user data with profile
    """

    profile = UserProfileSerializer(read_only=True)
    full_name = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            'id',
            'email',
            'first_name',
            'last_name',
            'full_name',
            'phone_number',
            'is_verified',
            'newsletter_subscription',
            'date_joined',
            'last_login',
            'profile'
        ]
        read_only_fields = [
            'id',
            'email',
            'is_verified',
            'date_joined',
            'last_login'
        ]

    def get_full_name(self, obj):
        return obj.get_full_name()


class UpdateProfileSerializer(serializers.ModelSerializer):
    """
    Update User Profile Serializer
    """

    # Profile fields
    avatar = serializers.ImageField(required=False)
    date_of_birth = serializers.DateField(required=False)
    gender = serializers.CharField(required=False)
    bio = serializers.CharField(required=False, allow_blank=True)
    preferred_language = serializers.CharField(required=False)
    preferred_currency = serializers.CharField(required=False)

    class Meta:
        model = User
        fields = [
            'first_name',
            'last_name',
            'phone_number',
            'newsletter_subscription',
            # Profile fields
            'avatar',
            'date_of_birth',
            'gender',
            'bio',
            'preferred_language',
            'preferred_currency',
        ]

    def update(self, instance, validated_data):
        """Update user and profile"""

        # Extract profile fields
        profile_fields = [
            'avatar', 'date_of_birth', 'gender',
            'bio', 'preferred_language', 'preferred_currency'
        ]
        profile_data = {}
        for field in profile_fields:
            if field in validated_data:
                profile_data[field] = validated_data.pop(field)

        # Update user fields
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()

        # Update profile fields
        if profile_data and hasattr(instance, 'profile'):
            for attr, value in profile_data.items():
                setattr(instance.profile, attr, value)
            instance.profile.save()

        return instance


class ChangePasswordSerializer(serializers.Serializer):
    """
    Change Password Serializer
    """

    old_password = serializers.CharField(
        required=True,
        write_only=True,
        style={'input_type': 'password'}
    )

    new_password = serializers.CharField(
        required=True,
        write_only=True,
        validators=[validate_password],
        style={'input_type': 'password'}
    )

    new_password_confirm = serializers.CharField(
        required=True,
        write_only=True,
        style={'input_type': 'password'}
    )

    def validate_old_password(self, value):
        """Check old password is correct"""
        user = self.context['request'].user
        if not user.check_password(value):
            raise serializers.ValidationError(
                "Your current password is incorrect."
            )
        return value

    def validate(self, attrs):
        """Check new passwords match"""
        if attrs['new_password'] != attrs['new_password_confirm']:
            raise serializers.ValidationError({
                "new_password": "New passwords do not match."
            })
        return attrs

    def save(self, **kwargs):
        """Update password"""
        user = self.context['request'].user
        user.set_password(self.validated_data['new_password'])
        user.save()
        return user


class AddressSerializer(serializers.ModelSerializer):
    """
    Address Serializer
    """

    class Meta:
        model = Address
        fields = [
            'id',
            'address_type',
            'full_name',
            'phone_number',
            'address_line1',
            'address_line2',
            'city',
            'state_province',
            'postal_code',
            'country',
            'is_default',
            'delivery_instructions',
            'created_at',
            'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']

    def create(self, validated_data):
        """Create address for current user"""
        user = self.context['request'].user
        return Address.objects.create(user=user, **validated_data)


class TokenSerializer(serializers.Serializer):
    """
    Token Serializer
    Returns access and refresh tokens with user data
    """

    access = serializers.CharField(read_only=True)
    refresh = serializers.CharField(read_only=True)
    user = UserSerializer(read_only=True)

    @classmethod
    def get_tokens_for_user(cls, user):
        """Generate JWT tokens for user"""
        refresh = RefreshToken.for_user(user)
        return {
            'refresh': str(refresh),
            'access': str(refresh.access_token),
            'user': UserSerializer(user).data
        }