# backend/apps/products/filters.py
"""
Product Filters
Advanced filtering for product listings
"""

import django_filters
from django.db.models import Q
from .models import Product, Category, Brand


class ProductFilter(django_filters.FilterSet):
    """
    Product Filter
    Supports filtering by price, category, brand, rating, etc.
    """

    # Price range
    min_price = django_filters.NumberFilter(
        field_name='price',
        lookup_expr='gte',
        label='Minimum Price'
    )

    max_price = django_filters.NumberFilter(
        field_name='price',
        lookup_expr='lte',
        label='Maximum Price'
    )

    # Category filter (by slug)
    category = django_filters.CharFilter(
        field_name='category__slug',
        lookup_expr='exact',
        label='Category Slug'
    )

    # Brand filter (by slug)
    brand = django_filters.CharFilter(
        field_name='brand__slug',
        lookup_expr='exact',
        label='Brand Slug'
    )

    # Multiple brands (comma-separated slugs)
    brands = django_filters.CharFilter(
        method='filter_brands',
        label='Brand Slugs (comma-separated)'
    )

    # Badge filters
    is_featured = django_filters.BooleanFilter(
        field_name='is_featured',
        label='Featured Products'
    )

    is_new_arrival = django_filters.BooleanFilter(
        field_name='is_new_arrival',
        label='New Arrivals'
    )

    is_on_sale = django_filters.BooleanFilter(
        field_name='is_on_sale',
        label='On Sale'
    )

    is_hot_deal = django_filters.BooleanFilter(
        field_name='is_hot_deal',
        label='Hot Deals'
    )

    # Condition filter
    condition = django_filters.ChoiceFilter(
        field_name='condition',
        choices=Product.CONDITION_CHOICES,
        label='Product Condition'
    )

    # In stock filter
    in_stock = django_filters.BooleanFilter(
        method='filter_in_stock',
        label='In Stock Only'
    )

    class Meta:
        model = Product
        fields = [
            'min_price',
            'max_price',
            'category',
            'brand',
            'brands',
            'is_featured',
            'is_new_arrival',
            'is_on_sale',
            'is_hot_deal',
            'condition',
            'in_stock',
        ]

    def filter_brands(self, queryset, name, value):
        """Filter by multiple brands"""
        if value:
            brand_slugs = [b.strip() for b in value.split(',')]
            return queryset.filter(brand__slug__in=brand_slugs)
        return queryset

    def filter_in_stock(self, queryset, name, value):
        """Filter by stock availability"""
        if value:
            return queryset.filter(
                Q(track_inventory=False) |
                Q(inventory__quantity__gt=0)
            )
        return queryset