import React from 'react';
import { ProductItem } from '../../types';
import { ProductCard } from './ProductCard';

interface ProductsAllProps {
  products: ProductItem[];
  t: (key: string) => string;
}

export const ProductsAll: React.FC<ProductsAllProps> = ({ products, t }) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} t={t} />
      ))}
    </div>
  );
};
