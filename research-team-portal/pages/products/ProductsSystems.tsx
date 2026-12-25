import React, { useEffect, useState, useMemo } from 'react';
import { Download } from 'lucide-react';
import { apiService } from '../../services/apiService';
import { API_BASE_URL } from '../../services/httpClient';
import { useLanguage } from '../../contexts/LanguageContext';

interface SoftwareItem {
  id: number;
  softwareName: string;
  downloadUrl: string;
  description?: string;
}

interface ProductsSystemsProps {
  t: (key: string) => string;
}

export const ProductsSystems: React.FC<ProductsSystemsProps> = ({ t }) => {
  const { language } = useLanguage();
  const [software, setSoftware] = useState<SoftwareItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    apiService.getSoftware().then((data) => {
      setSoftware(data);
      setLoading(false);
    }).catch(() => {
      setLoading(false);
    });
  }, [language]);

  const emptyText = useMemo(() => {
    const key = 'products.software.empty';
    const result = t(key);
    return result && result !== key ? result : language === 'cn' ? '暂无工具软件' : 'No software available';
  }, [t, language]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (software.length === 0) {
    return (
      <div className="text-center py-12 text-slate-500">
        {emptyText}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
      {software.map((item) => (
        <div
          key={item.id}
          className="bg-white rounded-none shadow-sm border border-slate-200 overflow-hidden hover:shadow-md hover:border-blue-300 transition-all group p-5"
        >
          <h3 className="text-lg font-bold text-slate-900 mb-2 group-hover:text-blue-700 transition-colors">
            {item.softwareName}
          </h3>
          {item.description && (
            <p className="text-sm text-slate-600 leading-relaxed line-clamp-3 mb-4">
              {item.description}
            </p>
          )}
          <div className="flex items-center justify-between pt-3 border-t border-slate-100">
            <a
              href={`${API_BASE_URL}/software/download/${item.id}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-800 transition-colors"
            >
              <Download size={14} />
              <span>{t('products.software.download')}</span>
            </a>
          </div>
        </div>
      ))}
    </div>
  );
};
