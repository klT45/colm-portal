import React, { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import { apiService } from '../../services/apiService';
import { API_BASE_URL } from '../../services/httpClient';
import type { SoftwareDto } from '../../types/documents';

interface ProductsSystemsProps {
  t: (key: string) => string;
}

export const ProductsSystems: React.FC<ProductsSystemsProps> = ({ t }) => {
  const [software, setSoftware] = useState<SoftwareDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    apiService.getSoftware()
      .then(setSoftware)
      .catch(() => setFailed(true))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (failed) {
    return (
      <div role="alert" className="py-12 text-center text-red-600">
        {t('products.software.failed')}
      </div>
    );
  }

  if (software.length === 0) {
    return (
      <div className="text-center py-12 text-slate-500">
        {t('products.software.empty')}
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
          <h3 className="break-words text-lg font-bold text-slate-900 mb-2 group-hover:text-blue-700 transition-colors">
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
