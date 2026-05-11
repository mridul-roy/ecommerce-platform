# backend/apps/products/views.py
"""
Product API Views
Complete product catalog endpoints
"""

from rest_framework import status, generics, permissions, filters
from rest_framework.response import Response
from rest_framework.views import APIView
from django_filters.rest_framework import DjangoFilterBackend
from django.db.models import Q, Avg
from .models import Category, Brand, Product, ProductImage
from .serializers import (
    CategorySerializer,
    CategoryMiniSerializer,
    BrandSerializer,
    ProductListSerializer,
    ProductDetailSerializer,
    ProductCreateUpdateSerializer,
)
from .filters import ProductFilter


class CategoryListView(generics.ListAPIView):
    """
    GET /api/products/categories/
    List all active categories
    """
    permission_classes = [permissions.AllowAny]
    serializer_class = CategorySerializer

    def get_queryset(self):
        """Return only top-level active categories"""
        return Category.objects.filter(
            is_active=True,
            parent=None
        ).prefetch_related('children')

    def list(self, request, *args, **kwargs):
        queryset = self.get_queryset()
        serializer = self.get_serializer(queryset, many=True)
        return Response({
            'success': True,
            'count': queryset.count(),
            'data': serializer.data
        })


class CategoryDetailView(generics.RetrieveAPIView):
    """
    GET /api/products/categories/<slug>/
    Get category details with products
    """
    permission_classes = [permissions.AllowAny]
    serializer_class = CategorySerializer
    lookup_field = 'slug'

    def get_queryset(self):
        return Category.objects.filter(is_active=True)

    def retrieve(self, request, *args, **kwargs):
        instance = self.get_object()
        serializer = self.get_serializer(instance)

        # Get products in this category
        products = Product.objects.filter(
            category=instance,
            is_active=True
        )

        return Response({
            'success': True,
            'data': {
                'category': serializer.data,
                'product_count': products.count()
            }
        })


class BrandListView(generics.ListAPIView):
    """
    GET /api/products/brands/
    List all active brands
    """
    permission_classes = [permissions.AllowAny]
    serializer_class = BrandSerializer

    def get_queryset(self):
        return Brand.objects.filter(is_active=True)

    def list(self, request, *args, **kwargs):
        queryset = self.get_queryset()
        serializer = self.get_serializer(queryset, many=True)
        return Response({
            'success': True,
            'count': queryset.count(),
            'data': serializer.data
        })


class ProductListView(generics.ListAPIView):
    """
    GET /api/products/
    List all active products with filtering, search, and sorting
    """
    permission_classes = [permissions.AllowAny]
    serializer_class = ProductListSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_class = ProductFilter
    search_fields = ['name', 'description', 'short_description', 'sku']
    ordering_fields = ['price', 'created_at', 'name', 'view_count']
    ordering = ['-created_at']

    def get_queryset(self):
        return Product.objects.filter(
            is_active=True
        ).select_related(
            'category', 'brand'
        ).prefetch_related(
            'images', 'variants', 'reviews'
        )

    def list(self, request, *args, **kwargs):
        queryset = self.filter_queryset(self.get_queryset())
        page = self.paginate_queryset(queryset)

        if page is not None:
            serializer = self.get_serializer(page, many=True)
            return self.get_paginated_response(serializer.data)

        serializer = self.get_serializer(queryset, many=True)
        return Response({
            'success': True,
            'count': queryset.count(),
            'data': serializer.data
        })


class ProductDetailView(generics.RetrieveAPIView):
    """
    GET /api/products/<slug>/
    Get full product details
    """
    permission_classes = [permissions.AllowAny]
    serializer_class = ProductDetailSerializer
    lookup_field = 'slug'

    def get_queryset(self):
        return Product.objects.filter(
            is_active=True
        ).select_related(
            'category', 'brand', 'inventory'
        ).prefetch_related(
            'images', 'variants', 'specifications', 'reviews'
        )

    def retrieve(self, request, *args, **kwargs):
        instance = self.get_object()

        # Increment view count
        Product.objects.filter(pk=instance.pk).update(
            view_count=instance.view_count + 1
        )

        serializer = self.get_serializer(instance)

        # Get related products
        related = Product.objects.filter(
            category=instance.category,
            is_active=True
        ).exclude(pk=instance.pk)[:6]

        related_serializer = ProductListSerializer(
            related,
            many=True,
            context={'request': request}
        )

        return Response({
            'success': True,
            'data': {
                'product': serializer.data,
                'related_products': related_serializer.data
            }
        })


class FeaturedProductsView(generics.ListAPIView):
    """
    GET /api/products/featured/
    Get featured products for homepage
    """
    permission_classes = [permissions.AllowAny]
    serializer_class = ProductListSerializer

    def get_queryset(self):
        return Product.objects.filter(
            is_active=True,
            is_featured=True
        ).select_related('category', 'brand').prefetch_related('images')[:12]

    def list(self, request, *args, **kwargs):
        queryset = self.get_queryset()
        serializer = self.get_serializer(queryset, many=True)
        return Response({
            'success': True,
            'count': queryset.count(),
            'data': serializer.data
        })


class NewArrivalsView(generics.ListAPIView):
    """
    GET /api/products/new-arrivals/
    Get new arrival products
    """
    permission_classes = [permissions.AllowAny]
    serializer_class = ProductListSerializer

    def get_queryset(self):
        return Product.objects.filter(
            is_active=True,
            is_new_arrival=True
        ).select_related('category', 'brand').prefetch_related('images')[:12]

    def list(self, request, *args, **kwargs):
        queryset = self.get_queryset()
        serializer = self.get_serializer(queryset, many=True)
        return Response({
            'success': True,
            'count': queryset.count(),
            'data': serializer.data
        })


class SaleProductsView(generics.ListAPIView):
    """
    GET /api/products/on-sale/
    Get products on sale
    """
    permission_classes = [permissions.AllowAny]
    serializer_class = ProductListSerializer

    def get_queryset(self):
        return Product.objects.filter(
            is_active=True,
            is_on_sale=True
        ).select_related('category', 'brand').prefetch_related('images')[:12]

    def list(self, request, *args, **kwargs):
        queryset = self.get_queryset()
        serializer = self.get_serializer(queryset, many=True)
        return Response({
            'success': True,
            'count': queryset.count(),
            'data': serializer.data
        })


class SearchView(generics.ListAPIView):
    """
    GET /api/products/search/?q=keyword
    Search products by keyword
    """
    permission_classes = [permissions.AllowAny]
    serializer_class = ProductListSerializer

    def get_queryset(self):
        query = self.request.query_params.get('q', '').strip()

        if not query:
            return Product.objects.none()

        return Product.objects.filter(
            is_active=True
        ).filter(
            Q(name__icontains=query) |
            Q(description__icontains=query) |
            Q(short_description__icontains=query) |
            Q(sku__icontains=query) |
            Q(brand__name__icontains=query) |
            Q(category__name__icontains=query)
        ).select_related(
            'category', 'brand'
        ).prefetch_related('images').distinct()

    def list(self, request, *args, **kwargs):
        query = request.query_params.get('q', '').strip()
        queryset = self.get_queryset()

        page = self.paginate_queryset(queryset)
        if page is not None:
            serializer = self.get_serializer(page, many=True)
            return self.get_paginated_response(serializer.data)

        serializer = self.get_serializer(queryset, many=True)
        return Response({
            'success': True,
            'query': query,
            'count': queryset.count(),
            'data': serializer.data
        })


class ProductAdminView(generics.ListCreateAPIView):
    """
    Admin only: Create and list products
    GET  /api/products/admin/
    POST /api/products/admin/
    """
    permission_classes = [permissions.IsAdminUser]
    serializer_class = ProductCreateUpdateSerializer

    def get_queryset(self):
        return Product.objects.all().select_related(
            'category', 'brand'
        ).prefetch_related('images')

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        if serializer.is_valid():
            product = serializer.save()
            return Response({
                'success': True,
                'message': 'Product created successfully.',
                'data': ProductDetailSerializer(product).data
            }, status=status.HTTP_201_CREATED)

        return Response({
            'success': False,
            'errors': serializer.errors
        }, status=status.HTTP_400_BAD_REQUEST)


class ProductAdminDetailView(generics.RetrieveUpdateDestroyAPIView):
    """
    Admin only: Get, update, delete product
    GET    /api/products/admin/<slug>/
    PUT    /api/products/admin/<slug>/
    DELETE /api/products/admin/<slug>/
    """
    permission_classes = [permissions.IsAdminUser]
    serializer_class = ProductCreateUpdateSerializer
    lookup_field = 'slug'
    queryset = Product.objects.all()

    def update(self, request, *args, **kwargs):
        instance = self.get_object()
        serializer = self.get_serializer(
            instance,
            data=request.data,
            partial=True
        )
        if serializer.is_valid():
            product = serializer.save()
            return Response({
                'success': True,
                'message': 'Product updated successfully.',
                'data': ProductDetailSerializer(product).data
            })

        return Response({
            'success': False,
            'errors': serializer.errors
        }, status=status.HTTP_400_BAD_REQUEST)

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        instance.is_active = False
        instance.save()
        return Response({
            'success': True,
            'message': 'Product deactivated successfully.'
        })