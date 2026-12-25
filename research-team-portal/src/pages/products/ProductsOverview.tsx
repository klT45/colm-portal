import React from 'react';
import { Database, Cpu, Monitor } from 'lucide-react';

interface ProductsOverviewProps {
  t: (key: string) => string;
  onNavigate: (key: string) => void;
}

export const ProductsOverview: React.FC<ProductsOverviewProps> = ({ t, onNavigate }) => {
  const sections = [
    { key: 'dataset', icon: Database, titleKey: 'products.tab.dataset', descKey: 'products.overview.datasetDesc' },
    { key: 'model', icon: Cpu, titleKey: 'products.tab.model', descKey: 'products.overview.modelDesc' },
    { key: 'system', icon: Monitor, titleKey: 'products.tab.system', descKey: 'products.overview.systemDesc' },
  ];

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
      {sections.map(({ key, icon: Icon, titleKey, descKey }) => (
        <button
          key={key}
          onClick={() => onNavigate(key)}
          className="flex items-start gap-4 rounded-none border border-slate-200 bg-white p-7 text-left shadow-sm transition-all duration-200 group hover:-translate-y-1 hover:border-sky-300 hover:shadow-lg"
        >
          <div className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-none bg-blue-50 group-hover:bg-blue-100 transition-colors">
            <Icon className="w-6 h-6 text-blue-600" />
          </div>
          <div className="min-w-0">
            <h3 className="text-xl font-semibold text-slate-900 mb-2 group-hover:text-blue-600 transition-colors">
              {t(titleKey)}
            </h3>
            <p className="text-slate-600 text-sm leading-6">{t(descKey)}</p>
          </div>
        </button>
      ))}
    </div>
  );
};
