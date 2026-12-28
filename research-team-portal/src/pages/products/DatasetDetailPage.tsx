import React, { useEffect, useState, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Database, CheckCircle } from 'lucide-react';
import { Dataset } from '../../types/dataset';
import { datasetService } from '../../services/datasetService';
import { RoutePath } from '../../types';
import { useLanguage } from '../../contexts/LanguageContext';
import { useAuth } from '../../contexts/AuthContext';
import { buildDatasetVisualizationUrl } from '../../services/visualizationUrl';

// 模拟图片
const DATASET_IMAGES: Record<string, string> = {
  'ds-001': '/images/dataset-cover-1.jpg',
  'ds-002': '/images/dataset-cover-2.jpg',
  'ds-003': '/images/dataset-cover-3.jpg',
  'ds-004': '/images/dataset-cover-4.jpg',
};

const formatDisplayDate = (value?: string): string => {
  if (!value) return 'N/A';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toISOString().slice(0, 10);
};

export const DatasetDetailPage: React.FC = () => {
  const navigate = useNavigate();
  const { datasetId } = useParams<{ datasetId: string }>();
  const { language, t } = useLanguage();
  const { isAuthenticated } = useAuth();

  const [dataset, setDataset] = useState<Dataset | null>(null);
  const [loading, setLoading] = useState(true);
  const [showVariablesTable, setShowVariablesTable] = useState(false);
  const [activeTab, setActiveTab] = useState<'detail' | 'download' | 'visualization'>('detail');

  const sortedVariables = useMemo(() => {
    if (!dataset?.variables) return [];
    return [...dataset.variables].sort((a, b) => a.name.localeCompare(b.name));
  }, [dataset]);

  const publicationReferences = dataset?.publication?.references || [];

  const dataDescriptionRows = useMemo(() => {
    if (!dataset) return [];
    return [
      {
        key: 'timePeriod',
        label: language === 'cn' ? '时间范围' : 'Time Period',
        value: `${dataset.meta.startYear}-${dataset.meta.endYear}`
      },
      {
        key: 'coverage',
        label: language === 'cn' ? '覆盖区域' : 'Coverage',
        value: dataset.meta.regions.join(', ') || 'N/A'
      },
      {
        key: 'resolution',
        label: language === 'cn' ? '空间分辨率' : 'Spatial Resolution',
        value: '4°'
      },
      {
        key: 'format',
        label: language === 'cn' ? '数据格式' : 'Data Format',
        value: dataset.format || 'NetCDF'
      },
      {
        key: 'variablesCount',
        label: language === 'cn' ? '数据变量' : 'Data Variables',
        value: language === 'cn' ? `${dataset.variables.length} 个变量` : `${dataset.variables.length} variables`
      },
      {
        key: 'updateFrequency',
        label: language === 'cn' ? '更新频率' : 'Update Frequency',
        value: dataset.updateFrequency || 'N/A'
      }
    ];
  }, [dataset, language]);

  const publicationInfoRows = useMemo(() => {
    if (!dataset) return [];
    return [
      {
        key: 'references',
        label: language === 'cn' ? '参考文献' : 'References',
        value: publicationReferences
      },
      {
        key: 'doi',
        label: 'DOI',
        value: dataset.publication?.doi || 'N/A'
      },
      {
        key: 'license',
        label: language === 'cn' ? '许可' : 'License',
        value: dataset.publication?.license || 'N/A'
      },
      {
        key: 'publishedAt',
        label: language === 'cn' ? '出版日期' : 'Published Date',
        value: formatDisplayDate(dataset.publication?.publishedAt)
      },
      {
        key: 'updatedAt',
        label: language === 'cn' ? '更新日期' : 'Updated Date',
        value: formatDisplayDate(dataset.publication?.updatedAt)
      }
    ];
  }, [dataset, language, publicationReferences]);

  // 加载数据
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    const fetchDataset = async () => {
      if (!datasetId) return;
      setLoading(true);
      setLoadError(false);
      try {
        const data = await datasetService.getDatasetDetail(datasetId);
        setDataset(data);
      } catch (error) {
        console.error('Failed to fetch dataset:', error);
        setDataset(null);
        setLoadError(true);
      } finally {
        setLoading(false);
      }
    };

    fetchDataset();
  }, [datasetId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!dataset) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <Database className="w-16 h-16 text-slate-300 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-slate-900 mb-2">
            {loadError
              ? (language === 'cn' ? '数据集加载失败，请稍后重试' : 'Failed to load dataset. Please try again later')
              : (language === 'cn' ? '数据集未找到' : 'Dataset not found')}
          </h2>
          <button
            onClick={() => navigate(RoutePath.DATASETS)}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-none hover:bg-blue-700"
          >
            {language === 'cn' ? '返回数据集列表' : 'Back to datasets'}
          </button>
        </div>
      </div>
    );
  }

  const imageUrl = DATASET_IMAGES[dataset.id] || '/images/dataset-cover-default.jpg';

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Back Button */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        <button
          onClick={() => navigate(RoutePath.DATASETS)}
          className="flex items-center text-slate-600 hover:text-blue-600 mb-4 transition-colors"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          {language === 'cn' ? '返回数据集列表' : 'Back to dataset list'}
        </button>
      </div>

      {/* Hero Section */}
      <div className="relative h-72 md:h-80 overflow-hidden">
        <img
          src={imageUrl}
          alt={dataset.name}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 via-slate-900/50 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8">
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-wrap items-center gap-3 mb-3">
              <span className={`px-3 py-1 rounded-none text-sm font-medium ${
                dataset.accessLevel === 'Public'
                  ? 'bg-green-500/90 text-white'
                  : 'bg-amber-500/90 text-white'
              }`}>
                {dataset.accessLevel === 'Public' ? t('dataset.public') : t('dataset.restricted')}
              </span>
              <span className="px-3 py-1 rounded-none text-sm font-medium bg-blue-600/90 text-white">
                v{dataset.version}
              </span>
            </div>
            <h1 className="text-2xl md:text-4xl font-bold text-white">{dataset.name}</h1>
          </div>
        </div>
      </div>

      {/* Sub Navigation */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex gap-1">
            <button
              onClick={() => setActiveTab('detail')}
              className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                activeTab === 'detail'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              {language === 'cn' ? '数据集详情' : 'Dataset Detail'}
            </button>
            <button
              onClick={() => {
                if (!isAuthenticated) {
                  navigate(RoutePath.LOGIN);
                } else {
                  navigate(`${RoutePath.DATASETS}/${datasetId}/download`);
                }
              }}
              className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                activeTab === 'download'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              {language === 'cn' ? '数据集下载' : 'Dataset Download'}
            </button>
            <button
              onClick={() => {
                setActiveTab('visualization');
                if (dataset?.visualizationUrl) {
                  window.open(
                    buildDatasetVisualizationUrl(dataset.visualizationUrl, dataset.id),
                    '_blank',
                    'noopener,noreferrer'
                  );
                }
              }}
              className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                activeTab === 'visualization'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              {language === 'cn' ? '可视化' : 'Visualization'}
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            {/* Description */}
            <section className="bg-white rounded-none border border-slate-200 p-6">
              <h2 className="text-xl font-semibold text-slate-900 mb-4">
                {language === 'cn' ? '数据集概述' : 'Dataset Overview'}
              </h2>
              <p className="text-slate-600 leading-relaxed whitespace-pre-line">
                {dataset.longDescription || dataset.description}
              </p>
            </section>

            {/* Features */}
            {dataset.features && dataset.features.length > 0 && (
              <section className="bg-white rounded-none border border-slate-200 p-6">
                <h2 className="text-xl font-semibold text-slate-900 mb-4">
                  {language === 'cn' ? '数据特点' : 'Dataset Features'}
                </h2>
                <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {dataset.features.map((feature, index) => (
                    <li key={index} className="flex items-start">
                      <CheckCircle className="w-5 h-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                      <span className="text-slate-600">{feature}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Unified Data Description Table */}
            <section className="bg-white border border-slate-200 p-6">
              <h2 className="text-xl font-semibold text-slate-900 mb-4">
                {language === 'cn' ? '数据描述' : 'Data Description'}
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full border-t border-b border-slate-200 text-sm">
                  <thead>
                    <tr className="border-b border-slate-200">
                      <th className="w-56 py-2 pr-4 text-left font-semibold text-slate-900">
                        {language === 'cn' ? '属性' : 'Attribute'}
                      </th>
                      <th className="py-2 text-left font-normal text-slate-700">
                        {language === 'cn' ? '数据描述' : 'Data Description'}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {dataDescriptionRows.map((item) => (
                      <tr key={item.key} className="border-b border-slate-200 last:border-b-0">
                        <td className="py-2 pr-4 align-top font-semibold text-slate-900">{item.label}</td>
                        <td className="py-2 align-top text-slate-700">
                          {Array.isArray(item.value) ? (
                            item.value.length > 0 ? (
                              <div className="space-y-1">
                                {item.value.map((reference, index) => (
                                  <p key={`${item.key}-${index}`} className="leading-6 text-slate-700">
                                    {reference}
                                  </p>
                                ))}
                              </div>
                            ) : (
                              'N/A'
                            )
                          ) : (
                            item.value
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Variables - Toggle Table */}
            {dataset.variables && dataset.variables.length > 0 && (
              <section className="bg-white rounded-none border border-slate-200 p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-semibold text-slate-900">
                    {language === 'cn' ? '数据变量' : 'Data Variables'}
                  </h2>
                  <span className="text-sm text-slate-500">
                    {dataset.variables.length} {language === 'cn' ? '个变量' : 'variables'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowVariablesTable(prev => !prev)}
                  className="w-full md:w-auto inline-flex items-center justify-center px-6 py-3 rounded-none bg-blue-600 text-white font-medium hover:bg-blue-700 transition-colors"
                >
                  {showVariablesTable
                    ? (language === 'cn' ? '收起变量表格' : 'Hide Variable Table')
                    : (language === 'cn' ? '查看变量表格' : 'Show Variable Table')}
                </button>

                {showVariablesTable && (
                  <div className="mt-4 overflow-x-auto border border-slate-200 rounded-none">
                    <table className="min-w-full divide-y divide-slate-200">
                      <thead className="bg-slate-50">
                        <tr>
                          <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wide">
                            {language === 'cn' ? '变量名' : 'Variable'}
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wide">
                            {language === 'cn' ? '描述' : 'Description'}
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wide">
                            {language === 'cn' ? '单位' : 'Unit'}
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-slate-100">
                        {sortedVariables.map(variable => (
                          <tr key={variable.id} className="hover:bg-slate-50">
                            <td className="px-4 py-3 text-sm font-mono text-slate-900 whitespace-nowrap">
                              {variable.name}
                            </td>
                            <td className="px-4 py-3 text-sm text-slate-600">
                              {variable.description || 'N/A'}
                            </td>
                            <td className="px-4 py-3 text-sm text-slate-600 whitespace-nowrap">
                              {variable.unit || 'N/A'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            )}

            {/* Citation */}
            {dataset.citation && (
              <section className="bg-white rounded-none border border-slate-200 p-6">
                <h2 className="text-xl font-semibold text-slate-900 mb-4">
                  {language === 'cn' ? '引用方式' : 'Citation'}
                </h2>
                <div className="bg-slate-50 border border-slate-200 rounded-none p-4">
                  <code className="text-sm text-slate-700 break-all">{dataset.citation}</code>
                </div>
              </section>
            )}
          </div>

          <aside className="space-y-6">
            <section className="bg-white rounded-none border border-slate-200 p-6">
              <h3 className="text-lg font-semibold text-slate-900 mb-3">
                {language === 'cn' ? '出版信息' : 'Publication Info'}
              </h3>
              <div className="text-sm border-t border-slate-200">
                {publicationInfoRows.map((item) => (
                  <div key={item.key} className="py-3 border-b border-slate-200">
                    <p className="font-semibold text-slate-900 mb-1">{item.label}</p>
                    {Array.isArray(item.value) ? (
                      item.value.length > 0 ? (
                        <div className="space-y-2 text-slate-700 leading-6">
                          {item.value.map((reference, index) => (
                            <p key={`${item.key}-${index}`}>{reference}</p>
                          ))}
                        </div>
                      ) : (
                        <p className="text-slate-700">N/A</p>
                      )
                    ) : (
                      <p className="text-slate-700 break-all">{item.value}</p>
                    )}
                  </div>
                ))}
              </div>
            </section>
          </aside>
        </div>
      </div>
    </div>
  );
};
