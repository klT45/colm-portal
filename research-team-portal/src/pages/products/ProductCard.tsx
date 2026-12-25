import React from 'react';
import { Download, ExternalLink, Database, Server, Activity } from 'lucide-react';
import { ProductItem } from '../../types';

interface ProductCardProps {
  product: ProductItem;
  t: (key: string) => string;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, t }) => {
  return (
    <div className="bg-white rounded-none shadow-sm border border-slate-200 p-6 flex flex-col hover:shadow-md transition-all">
      {product.previewImageUrl && (
        <div className="mb-4 rounded-none overflow-hidden border border-slate-200 bg-slate-50">
          <img
            src={product.previewImageUrl}
            alt={product.name}
            className="w-full h-40 object-cover"
            loading="lazy"
          />
        </div>
      )}
      <div className="flex justify-between items-start mb-4">
        <div className="flex items-center space-x-3">
          <div
            className={`p-2 rounded-none ${
              product.type === 'Dataset'
                ? 'bg-purple-100 text-purple-700'
                : product.type === 'Model'
                  ? 'bg-indigo-100 text-indigo-700'
                  : 'bg-teal-100 text-teal-700'
            }`}
          >
            {product.type === 'Dataset' && <Database size={20} />}
            {product.type === 'Model' && <Server size={20} />}
            {product.type === 'System' && <Activity size={20} />}
          </div>
          <div>
            <h3 className="font-bold text-slate-900 text-lg">{product.name}</h3>
            <span className="text-xs font-mono text-slate-500 bg-slate-100 px-2 py-0.5 rounded-none">v{product.version}</span>
          </div>
        </div>
      </div>

      <p className="text-slate-600 text-sm leading-relaxed mb-6 flex-grow">{product.description}</p>

      {product.type === 'Dataset' && product.datasetMeta && (
        <div className="text-xs text-slate-500 mb-6">
          <div>
            {t('products.filters.year')}: {product.datasetMeta.startYear}–{product.datasetMeta.endYear}
          </div>
          <div>
            {t('products.filters.lat')}: {product.datasetMeta.minLat}–{product.datasetMeta.maxLat} / {t('products.filters.lon')}: {product.datasetMeta.minLon}–{product.datasetMeta.maxLon}
          </div>
          <div>
            {t('products.filters.region')}: {product.datasetMeta.regions.join(', ')}
          </div>
        </div>
      )}

      <div className="border-t border-slate-100 pt-4 flex justify-between items-center">
        <div className="text-xs text-slate-500">{t('products.updated')}: {new Date().toLocaleDateString()}</div>
        <button className="text-blue-600 hover:text-blue-800 text-sm font-semibold flex items-center transition-colors">
          {product.accessLevel === 'Public' ? (
            <>
              {t('products.download')} <Download size={16} className="ml-2" />
            </>
          ) : (
            <>
              {t('products.request')} <ExternalLink size={16} className="ml-2" />
            </>
          )}
        </button>
      </div>
    </div>
  );
};
