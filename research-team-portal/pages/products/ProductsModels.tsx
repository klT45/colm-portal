import React, { useState } from 'react';
import { ProductItem } from '../../types';
import { ProductCard } from './ProductCard';
import { DatasetDetail } from './DatasetDetail';

interface ProductsModelsProps {
  products: ProductItem[];
  t: (key: string) => string;
  language: 'en' | 'cn';
}

export const ProductsModels: React.FC<ProductsModelsProps> = ({ products, t, language }) => {
  const [selectedModelId, setSelectedModelId] = useState<string | null>(null);

  if (selectedModelId) {
    return (
      <DatasetDetail
        datasetId={selectedModelId}
        language={language}
        t={t}
        onBack={() => setSelectedModelId(null)}
      />
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {products.filter(p => p.type === 'Model').map((product) => (
        <div key={product.id} onClick={() => setSelectedModelId(product.id)} className="cursor-pointer">
          <ProductCard product={product} t={t} />
        </div>
      ))}
    </div>
  );
};
