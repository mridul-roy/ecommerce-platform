import ProductCard from '../home/ProductCard';
import ProductCardSkeleton from '../products/ProductCardSkeleton';

interface Product {
  id: number;
  name: string;
  slug: string;
  price: string;
  discount_price?: string;
  thumbnail?: string;
  stock_quantity: number;
  average_rating?: number;
  total_reviews?: number;
  is_featured?: boolean;
}

interface ProductGridProps {
  products: Product[];
  isLoading: boolean;
}

export default function ProductGrid({ products, isLoading }: ProductGridProps) {
  if (isLoading) {
    return (
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
        gap: '1.5rem',
        marginTop: '1.5rem',
      }}>
        {Array.from({ length: 12 }).map((_, i) => (
          <ProductCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
      gap: '1.5rem',
      marginTop: '1.5rem',
    }}>
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}