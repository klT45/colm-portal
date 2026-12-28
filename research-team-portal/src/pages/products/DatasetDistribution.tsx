import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Database, FileType, X, Calendar, MapPin, Tag } from 'lucide-react';
import { Dataset, DatasetKeyword } from '../../types/dataset';
import { datasetService } from '../../services/datasetService';
import { RoutePath } from '../../types';
import { useLanguage } from '../../contexts/LanguageContext';
import { useAuth } from '../../contexts/AuthContext';
import { PageHero } from '../../components/ui/PageHero';

// 模拟数据集图片
const DATASET_IMAGES: Record<string, string> = {
  'ds-001': '/images/dataset-cover-1.jpg',
  'ds-002': '/images/dataset-cover-2.jpg',
  'ds-003': '/images/dataset-cover-3.jpg',
  'ds-004': '/images/dataset-cover-4.jpg',
};

const DatasetCard: React.FC<{
  dataset: Dataset;
  onClick: () => void;
  t: (key: string) => string;
}> = ({ dataset, onClick, t }) => {
  const imageUrl = DATASET_IMAGES[dataset.id] || '/images/dataset-cover-default.jpg';

  return (
    <div
      onClick={onClick}
      className="group bg-white rounded-none border border-slate-200 overflow-hidden cursor-pointer hover:shadow-lg hover:border-blue-300 transition-all duration-300"
    >
      <div className="relative h-44 overflow-hidden">
        <img
          src={imageUrl}
          alt={dataset.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
        <div className="absolute top-3 right-3">
          <span className={`px-2 py-1 rounded-none text-xs font-medium ${
            dataset.accessLevel === 'Public'
              ? 'bg-green-500/90 text-white'
              : 'bg-amber-500/90 text-white'
          }`}>
            {dataset.accessLevel === 'Public' ? t('dataset.public') : t('dataset.restricted')}
          </span>
        </div>
        <div className="absolute bottom-3 left-3">
          <span className="px-2 py-1 rounded-none text-xs font-medium bg-blue-600/90 text-white">
            v{dataset.version}
          </span>
        </div>
      </div>

      <div className="p-5">
        <h3 className="text-lg font-semibold text-slate-900 mb-2 line-clamp-1 group-hover:text-blue-600 transition-colors">
          {dataset.name}
        </h3>
        <p className="text-sm text-slate-600 mb-4 line-clamp-2">
          {dataset.description}
        </p>

        <div className="flex flex-wrap gap-3 text-xs text-slate-500">
          <div className="flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5" />
            <span>{dataset.meta.startYear} - {dataset.meta.endYear}</span>
          </div>
          <div className="flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5" />
            <span>{dataset.meta.regions[0]}</span>
          </div>
          <div className="flex items-center gap-1">
            <FileType className="w-3.5 h-3.5" />
            <span>{dataset.format || 'NetCDF'}</span>
          </div>
        </div>

        {dataset.variables && dataset.variables.length > 0 && (
          <div className="mt-4 pt-4 border-t border-slate-100">
            <div className="flex flex-wrap gap-1.5">
              {dataset.variables.slice(0, 3).map((v) => (
                <span
                  key={v.id}
                  className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded-none text-xs"
                >
                  {v.name}
                </span>
              ))}
              {dataset.variables.length > 3 && (
                <span className="px-2 py-0.5 text-slate-400 text-xs">
                  +{dataset.variables.length - 3}
                </span>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export const DatasetDistribution: React.FC = () => {
  const navigate = useNavigate();
  const { language, t } = useLanguage();
  const { isInternal } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const [datasets, setDatasets] = useState<Dataset[]>([]);
  const [keywords, setKeywords] = useState<DatasetKeyword[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [keywordLoading, setKeywordLoading] = useState(true);

  const activeKeyword = (searchParams.get('keyword') || '').trim();

  useEffect(() => {
    let cancelled = false;

    const fetchKeywords = async () => {
      setKeywordLoading(true);
      try {
        const data = await datasetService.getAllKeywords();
        if (!cancelled) {
          setKeywords(data);
        }
      } catch (error) {
        if (!cancelled) {
          console.error('Failed to fetch dataset keywords:', error);
          setKeywords([]);
        }
      } finally {
        if (!cancelled) {
          setKeywordLoading(false);
        }
      }
    };

    fetchKeywords();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    const fetchDatasets = async () => {
      setLoading(true);
      setLoadError(false);
      try {
        const data = await datasetService.getDatasets({
          keyword: activeKeyword || undefined,
        });

        if (cancelled) return;

        const filtered = data.filter(ds =>
          ds.accessLevel === 'Public' || isInternal()
        );
        setDatasets(filtered);
      } catch (error) {
        if (!cancelled) {
          console.error('Failed to fetch datasets:', error);
          setDatasets([]);
          setLoadError(true);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchDatasets();

    return () => {
      cancelled = true;
    };
  }, [activeKeyword, isInternal]);

  const visibleKeywords = useMemo(() => {
    return keywords.filter(keyword => keyword.name.trim().length > 0);
  }, [keywords]);

  const updateSearchParams = (updater: (params: URLSearchParams) => void) => {
    const nextParams = new URLSearchParams(searchParams);
    updater(nextParams);
    setSearchParams(nextParams);
  };

  const handleKeywordSelect = (keywordName: string) => {
    updateSearchParams((params) => {
      if (keywordName === activeKeyword) {
        params.delete('keyword');
        return;
      }
      params.set('keyword', keywordName);
    });
  };

  const clearAllFilters = () => {
    setSearchParams(new URLSearchParams());
  };

  const handleDatasetClick = (datasetId: string) => {
    navigate(`${RoutePath.DATASETS}/${datasetId}`);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <PageHero title={t('products.tab.dataset')} subtitle={t('products.overview.datasetDesc')} />

      <div className="sticky top-0 z-30 bg-white border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col gap-4">
            <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-sm font-medium text-slate-700 mb-2">
                  <Tag className="w-4 h-4 text-blue-600" />
                  <span>{language === 'cn' ? '按关键词筛选' : 'Filter by keyword'}</span>
                </div>
                <p className="text-sm text-slate-500">
                  {language === 'cn'
                    ? '先按关键词选择数据集，再进入详情页和下载页。'
                    : 'Choose a dataset by keyword first, then continue to detail and download pages.'}
                </p>
              </div>

              {activeKeyword && (
                <button
                  onClick={clearAllFilters}
                  className="inline-flex items-center gap-1 text-sm text-blue-600 hover:text-blue-700 transition-colors"
                >
                  <X className="w-4 h-4" />
                  {language === 'cn' ? '清除关键词' : 'Clear keyword'}
                </button>
              )}
            </div>

            {keywordLoading ? (
              <div className="flex flex-wrap gap-2">
                {[1, 2, 3, 4, 5, 6].map((item) => (
                  <div key={item} className="h-9 w-24 rounded-none bg-slate-200 animate-pulse" />
                ))}
              </div>
            ) : visibleKeywords.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {visibleKeywords.map((keyword) => {
                  const isActive = keyword.name === activeKeyword;
                  return (
                    <button
                      key={keyword.id ?? keyword.name}
                      type="button"
                      onClick={() => handleKeywordSelect(keyword.name)}
                      className={`px-4 py-2 rounded-none border text-sm transition-colors ${
                        isActive
                          ? 'border-blue-600 bg-blue-600 text-white'
                          : 'border-slate-300 bg-white text-slate-700 hover:border-blue-300 hover:text-blue-600'
                      }`}
                    >
                      {keyword.name}
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="text-sm text-slate-500">
                {language === 'cn' ? '暂无可用关键词' : 'No keywords available'}
              </div>
            )}

            <div className="flex flex-wrap gap-4 text-sm text-slate-600">
              <div className="flex items-center gap-2">
                <Database className="w-4 h-4 text-blue-600" />
                <span>{datasets.length} {language === 'cn' ? '个数据集' : 'datasets'}</span>
              </div>
              {activeKeyword && (
                <div className="flex items-center gap-1">
                  <span className="text-slate-400">|</span>
                  <span>{language === 'cn' ? '当前关键词: ' : 'Current keyword: '}</span>
                  <span className="font-medium text-blue-600">{activeKeyword}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="bg-white rounded-none border border-slate-200 overflow-hidden animate-pulse">
                <div className="h-44 bg-slate-200" />
                <div className="p-5 space-y-3">
                  <div className="h-6 bg-slate-200 rounded-none w-3/4" />
                  <div className="h-4 bg-slate-200 rounded-none w-full" />
                  <div className="h-4 bg-slate-200 rounded-none w-2/3" />
                  <div className="flex gap-2 mt-4">
                    <div className="h-6 bg-slate-200 rounded-none w-16" />
                    <div className="h-6 bg-slate-200 rounded-none w-16" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : loadError ? (
          <div className="rounded-none border border-rose-200 bg-rose-50 px-5 py-6 text-center text-sm text-rose-700">
            {language === 'cn' ? '数据集加载失败，请稍后重试。' : 'Failed to load datasets. Please try again later.'}
          </div>
        ) : datasets.length === 0 ? (
          <div className="text-center py-16">
            <Database className="w-16 h-16 text-slate-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-slate-900 mb-2">
              {language === 'cn' ? '未找到数据集' : 'No datasets found'}
            </h3>
            <p className="text-slate-500 mb-4">
              {activeKeyword
                ? (language === 'cn' ? '尝试切换其他关键词。' : 'Try another keyword.')
                : (language === 'cn' ? '当前没有可展示的数据集。' : 'There are no datasets to display right now.')}
            </p>
            {activeKeyword && (
              <button
                onClick={clearAllFilters}
                className="px-4 py-2 bg-blue-600 text-white rounded-none hover:bg-blue-700 transition-colors"
              >
                {language === 'cn' ? '清除关键词' : 'Clear keyword'}
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {datasets.map((dataset) => (
              <DatasetCard
                key={dataset.id}
                dataset={dataset}
                onClick={() => handleDatasetClick(dataset.id)}
                t={t}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
