import React, { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileText, Code, Database, ArrowRight } from 'lucide-react';
import { apiService } from '../../services/apiService';
import { ModelItem, ModelFileItem } from '../../types/models';
import { useLanguage } from '../../contexts/LanguageContext';

interface ModelsListProps {
  t: (key: string) => string;
}

const FILE_TYPE_LABELS: Record<string, { en: string; cn: string }> = {
  DOCUMENT: { en: 'Documents', cn: '文档与指南' },
  SOURCE_CODE: { en: 'Source Code', cn: '源代码' },
  DATA: { en: 'Data Files', cn: '模型数据' },
};

export const ModelsList: React.FC<ModelsListProps> = ({ t }) => {
  const navigate = useNavigate();
  const { language } = useLanguage();
  const [models, setModels] = useState<ModelItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchModels = async () => {
      setLoading(true);
      try {
        const data = await apiService.getModels();
        setModels(data);
      } catch (error) {
        console.error('Failed to fetch models:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchModels();
  }, [language]);

  const viewDetailsText = useMemo(() => {
    const key = 'models.viewDetails';
    const result = t(key);
    return result && result !== key ? result : language === 'cn' ? '查看详情' : 'View Details';
  }, [t, language]);

  const emptyText = useMemo(() => {
    const key = 'models.empty';
    const result = t(key);
    return result && result !== key ? result : language === 'cn' ? '暂无模式数据' : 'No models available';
  }, [t, language]);

  const countByType = (files: ModelFileItem[], type: string): number => {
    let count = 0;
    const walk = (items: ModelFileItem[]) => {
      for (const f of items) {
        if (f.fileType === type) {
          if (f.isDirectory && f.children && f.children.length > 0) {
            walk(f.children);
          } else if (!f.isDirectory) {
            count += 1;
          }
        }
      }
    };
    walk(files);
    return count;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (models.length === 0) {
    return (
      <div className="text-center py-12 text-slate-500">
        {emptyText}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
      {models.map((model) => {
        const docCount = countByType(model.files, 'DOCUMENT');
        const srcCount = countByType(model.files, 'SOURCE_CODE');
        const dataCount = countByType(model.files, 'DATA');

        return (
          <div
            key={model.id}
            onClick={() => navigate(`/models/${model.id}`)}
            className="bg-white rounded-none shadow-sm border border-slate-200 overflow-hidden cursor-pointer hover:shadow-md hover:border-blue-300 transition-all group"
          >
            {/* Cover Image */}
            <div className="h-40 bg-gradient-to-br from-slate-700 to-slate-900 relative overflow-hidden">
              {model.coverImageUrl ? (
                <img
                  src={model.coverImageUrl}
                  alt={model.name}
                  className="w-full h-full object-cover opacity-70 group-hover:opacity-80 transition-opacity"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <Code size={48} className="text-white/40" />
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 to-transparent" />
              {model.version && (
                <div className="absolute top-3 right-3">
                  <span className="text-xs font-mono text-white bg-blue-600/80 backdrop-blur-sm px-2 py-0.5 rounded-none">
                    v{model.version}
                  </span>
                </div>
              )}
            </div>

            {/* Card Body */}
            <div className="p-5">
              <h3 className="text-lg font-bold text-slate-900 mb-1 group-hover:text-blue-700 transition-colors">
                {model.name}
              </h3>
              {model.fullName && (
                <p className="text-xs text-slate-500 mb-3 truncate">{model.fullName}</p>
              )}
              {model.description && (
                <p className="text-sm text-slate-600 leading-relaxed line-clamp-3 mb-4">
                  {model.description}
                </p>
              )}

              {/* File type summary */}
              <div className="flex items-center gap-4 text-xs text-slate-500 mb-4">
                {docCount > 0 && (
                  <span className="flex items-center gap-1">
                    <FileText size={12} className="text-blue-500" />
                    {docCount}
                  </span>
                )}
                {srcCount > 0 && (
                  <span className="flex items-center gap-1">
                    <Code size={12} className="text-indigo-500" />
                    {srcCount}
                  </span>
                )}
                {dataCount > 0 && (
                  <span className="flex items-center gap-1">
                    <Database size={12} className="text-teal-500" />
                    {dataCount}
                  </span>
                )}
              </div>

              {/* Action */}
              <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                <span className="text-sm text-slate-400 group-hover:text-blue-600 transition-colors">
                  {viewDetailsText}
                </span>
                <ArrowRight size={16} className="text-slate-400 group-hover:text-blue-600 group-hover:translate-x-1 transition-all" />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
