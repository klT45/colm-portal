import React, { useMemo } from 'react';
import { Database, Globe2, Map as MapIcon, ArrowRight } from 'lucide-react';
import { ProductItem } from '../../types';
import { useAuth } from '../../contexts/AuthContext';

interface ProductsDatasetCategoriesProps {
  products: ProductItem[];
  t: (key: string) => string;
  language: 'en' | 'cn';
  onSelect: (category: string) => void;
}

type CategoryItem = {
  key: string;
  title: string;
  desc: string;
  count: number;
  icon: React.ComponentType<{ className?: string }>;
};

export const ProductsDatasetCategories: React.FC<ProductsDatasetCategoriesProps> = ({ products, t, language, onSelect }) => {
  const { isInternal } = useAuth();

  const datasetProducts = useMemo(
    () => {
      const all = products.filter((p) => p.type === 'Dataset' && p.datasetMeta);
      const canSeeRestricted = isInternal();
      return all.filter((p) => p.accessLevel === 'Public' || canSeeRestricted);
    },
    [products, isInternal]
  );

  const categories = useMemo(() => {
    const counts = new Map<string, number>();

    for (const p of datasetProducts) {
      for (const r of p.datasetMeta?.regions ?? []) {
        counts.set(r, (counts.get(r) || 0) + 1);
      }
    }

    const items: CategoryItem[] = [
      {
        key: 'all',
        title: language === 'cn' ? '全部数据集' : 'All datasets',
        desc: language === 'cn' ? '查看全部可访问的数据集' : 'Browse all accessible datasets',
        count: datasetProducts.length,
        icon: Database,
      },
    ];

    const regions = Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([key, count]) => {
        const icon = key.toLowerCase().includes('global') ? Globe2 : MapIcon;
        return {
          key,
          title: key,
          desc: language === 'cn' ? '按区域分类浏览数据集' : 'Browse datasets by region',
          count,
          icon,
        } as CategoryItem;
      });

    return [...items, ...regions];
  }, [datasetProducts, language]);

  return (
    <div className="max-w-5xl mx-auto">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {categories.map(({ key, title, desc, count, icon: Icon }) => (
          <button
            key={key}
            type="button"
            onClick={() => onSelect(key)}
            className="flex items-start p-6 bg-white rounded-none border border-slate-200 hover:border-blue-300 hover:shadow-md transition-all text-left group"
          >
            <div className="flex-shrink-0 w-12 h-12 bg-blue-50 rounded-none flex items-center justify-center mr-4 group-hover:bg-blue-100 transition-colors">
              <Icon className="w-6 h-6 text-blue-600" />
            </div>
            <div className="min-w-0">
              <div className="flex items-start justify-between gap-3">
                <h3 className="text-lg font-semibold text-slate-900 group-hover:text-blue-600 transition-colors truncate">
                  {title}
                </h3>
                <span className="shrink-0 text-xs font-medium bg-slate-100 text-slate-700 px-2 py-1 rounded-none">
                  {count}
                </span>
              </div>
              <p className="mt-1 text-slate-600 text-sm">{desc}</p>
              <div className="mt-3 text-sm text-blue-600 font-medium inline-flex items-center">
                {t('products.filters.apply') || (language === 'cn' ? '进入' : 'Open')}
                <ArrowRight className="w-4 h-4 ml-2" />
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};
