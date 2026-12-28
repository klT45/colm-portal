import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Dataset, DatasetFile } from '../../types/dataset';
import { datasetService } from '../../services/datasetService';
import { API_BASE_URL } from '../../services/httpClient';
import { RoutePath } from '../../types';
import { useAuth } from '../../contexts/AuthContext';
import { ArrowLeft, Download, Calendar, FileType, HardDrive, Filter } from 'lucide-react';

const formatFileSize = (bytes: number): string => {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  if (bytes < 1024 * 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  return (bytes / (1024 * 1024 * 1024)).toFixed(2) + ' GB';
};

const formatYearLabel = (year: number, language: 'en' | 'cn'): string => {
  if (year === 0) {
    return language === 'cn' ? '静态' : 'Static';
  }
  return String(year);
};

const triggerDownload = (url: string, filename: string) => {
  const a = document.createElement('a');
  a.href = encodeURI(url);
  a.download = filename;
  a.rel = 'noopener noreferrer';
  document.body.appendChild(a);
  a.click();
  a.remove();
};

interface DatasetDownloadProps {
  datasetId: string;
  language: 'en' | 'cn';
  t: (key: string) => string;
  onBack: () => void;
}

export const DatasetDownload: React.FC<DatasetDownloadProps> = ({ datasetId, language, t, onBack }) => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const [dataset, setDataset] = useState<Dataset | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [showLoginHint, setShowLoginHint] = useState(false);

  // 筛选状态
  const [selectedYears, setSelectedYears] = useState<number[]>([]);
  const [selectedVariables, setSelectedVariables] = useState<string[]>([]);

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

  // 加载后默认全选
  useEffect(() => {
    if (dataset) {
      const allYears = [...new Set((dataset.files || []).map(file => file.year))];
      setSelectedYears(allYears);

      const downloadableVariableNames = new Set((dataset.files || []).map(file => file.variableId));
      setSelectedVariables(
        (dataset.variables || [])
          .filter(variable => downloadableVariableNames.has(variable.name))
          .map(variable => variable.name)
      );
    }
  }, [dataset]);

  // 获取所有可用年份
  const availableYears = React.useMemo(() => {
    if (!dataset?.files) return [];
    const years = new Set<number>();
    dataset.files.forEach(file => {
      years.add(file.year);
    });
    return Array.from(years).sort((a, b) => {
      if (a === 0) return 1;
      if (b === 0) return -1;
      return b - a;
    });
  }, [dataset]);

  // 获取所有变量
  const availableVariables = React.useMemo(() => {
    if (!dataset?.variables || !dataset.files) return [];
    const downloadableVariableNames = new Set(dataset.files.map(file => file.variableId));
    return dataset.variables.filter(variable => downloadableVariableNames.has(variable.name));
  }, [dataset]);

  // 根据筛选条件获取文件
  const filteredFiles = React.useMemo(() => {
    if (!dataset?.files) return [];

    return dataset.files.filter(file => {
      if (selectedYears.length === 0 || !selectedYears.includes(file.year)) {
        return false;
      }

      if (selectedVariables.length === 0 || !selectedVariables.includes(file.variableId)) {
        return false;
      }

      return true;
    });
  }, [dataset, selectedYears, selectedVariables]);

  // 按年份分组
  const filesByYear = React.useMemo(() => {
    const grouped: Record<number, DatasetFile[]> = {};
    filteredFiles.forEach(file => {
      if (!grouped[file.year]) {
        grouped[file.year] = [];
      }
      grouped[file.year].push(file);
    });
    return Object.entries(grouped)
      .sort(([a], [b]) => Number(b) - Number(a))
      .map(([year, files]) => ({
        year: Number(year),
        files: files.sort((a, b) => a.filename.localeCompare(b.filename))
      }));
  }, [filteredFiles]);

  const toggleYear = (year: number) => {
    setSelectedYears(prev =>
      prev.includes(year) ? prev.filter(y => y !== year) : [...prev, year]
    );
  };

  const toggleAllYears = () => {
    if (selectedYears.length === availableYears.length) {
      setSelectedYears([]);
    } else {
      setSelectedYears([...availableYears]);
    }
  };

  const toggleVariable = (variableName: string) => {
    setSelectedVariables(prev =>
      prev.includes(variableName) ? prev.filter(v => v !== variableName) : [...prev, variableName]
    );
  };

  const toggleAllVariables = () => {
    const allVariableNames = availableVariables.map(v => v.name);
    if (selectedVariables.length === allVariableNames.length) {
      setSelectedVariables([]);
    } else {
      setSelectedVariables(allVariableNames);
    }
  };

  const handleDownloadFile = (file: DatasetFile) => {
    if (!isAuthenticated) {
      setShowLoginHint(true);
      return;
    }
    const downloadUrl = `${API_BASE_URL}/datasets/${datasetId}/files/${file.id}/download`;
    triggerDownload(downloadUrl, file.filename);
  };

  const handleBatchDownload = () => {
    if (!isAuthenticated) {
      setShowLoginHint(true);
      return;
    }
    filteredFiles.forEach((file, index) => {
      setTimeout(() => {
        const downloadUrl = `${API_BASE_URL}/datasets/${datasetId}/files/${file.id}/download`;
        triggerDownload(downloadUrl, file.filename);
      }, index * 500);
    });
  };

  const totalSize = React.useMemo(() => {
    return filteredFiles.reduce((sum, file) => sum + file.size, 0);
  }, [filteredFiles]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (loadError || !dataset) {
    return (
      <div className="text-center py-20">
        {loadError ? (
          <div className="mx-auto max-w-md rounded-none border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-700">
            {language === 'cn' ? '数据加载失败，请稍后重试。' : 'Failed to load data. Please try again later.'}
          </div>
        ) : (
          <p className="text-slate-600">{t('dataset.notFound')}</p>
        )}
        <button onClick={onBack} className="mt-4 text-blue-600 hover:underline">
          {t('dataset.back')}
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto">
      {/* Back Button */}
      <button
        onClick={onBack}
        className="flex items-center text-slate-600 hover:text-blue-600 mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4 mr-2" />
        {t('dataset.back')}
      </button>

      {/* Page Header */}
      <div className="bg-white border border-slate-200 rounded-none p-6 mb-6">
        <h1 className="text-2xl font-bold text-slate-900 mb-2">
          {language === 'cn' ? '数据下载' : 'Data Download'}
        </h1>
        <p className="text-slate-600">
          {dataset.name} <span className="text-slate-400">v{dataset.version}</span>
        </p>
      </div>

      {/* Login Hint */}
      {showLoginHint && !isAuthenticated && (
        <div className="rounded-none border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 mb-6">
          <div className="font-semibold mb-1">
            {language === 'cn' ? '登录后即可下载' : 'Login required to download'}
          </div>
          <div className="text-amber-800 mb-3">
            {language === 'cn' ? '请先登录后再下载数据文件。' : 'Please login before downloading data files.'}
          </div>
          <button
            onClick={() => navigate(RoutePath.LOGIN)}
            className="inline-flex items-center justify-center px-3 py-1.5 rounded-none bg-amber-600 text-white hover:bg-amber-700"
          >
            {language === 'cn' ? '去登录' : 'Go to login'}
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Filter Panel */}
        <div className="lg:col-span-1">
          <div className="bg-white border border-slate-200 rounded-none p-5 sticky top-24">
            <div className="flex items-center gap-2 mb-4">
              <Filter className="w-5 h-5 text-slate-600" />
              <h2 className="font-semibold text-slate-900">{t('products.filters.title')}</h2>
            </div>

            {/* Year Filter */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-slate-500" />
                  <span className="text-sm font-medium text-slate-700">{t('products.select.years')}</span>
                </div>
                <button onClick={toggleAllYears} className="text-xs text-blue-600 hover:text-blue-700">
                  {selectedYears.length === availableYears.length ? t('products.select.deselectAll') : t('products.select.selectAll')}
                </button>
              </div>
              <div className="space-y-1 max-h-48 overflow-y-auto pr-2">
                {availableYears.map(year => (
                  <label key={year} className="flex items-center gap-2 py-1.5 px-2 rounded-none hover:bg-slate-50 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedYears.includes(year)}
                      onChange={() => toggleYear(year)}
                      className="rounded-none border-slate-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-sm text-slate-700">{formatYearLabel(year, language)}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Variable Filter */}
            <div className="border-t border-slate-200 pt-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <FileType className="w-4 h-4 text-slate-500" />
                  <span className="text-sm font-medium text-slate-700">{t('products.select.variables')}</span>
                </div>
                <button onClick={toggleAllVariables} className="text-xs text-blue-600 hover:text-blue-700">
                  {selectedVariables.length === availableVariables.length ? t('products.select.deselectAll') : t('products.select.selectAll')}
                </button>
              </div>
              <div className="space-y-1 max-h-48 overflow-y-auto pr-2">
                {availableVariables.map(variable => (
                  <label key={variable.name} className="flex items-center gap-2 py-1.5 px-2 rounded-none hover:bg-slate-50 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedVariables.includes(variable.name)}
                      onChange={() => toggleVariable(variable.name)}
                      className="rounded-none border-slate-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-sm text-slate-700 font-mono">{variable.name}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Summary */}
            <div className="border-t border-slate-200 pt-4 mt-4">
              <div className="text-sm text-slate-600">
                <div className="flex justify-between mb-1">
                  <span>{t('products.select.selectedFiles')}:</span>
                  <span className="font-medium text-slate-900">{filteredFiles.length}</span>
                </div>
                <div className="flex justify-between">
                  <span>{t('products.select.totalSize')}:</span>
                  <span className="font-medium text-slate-900">{formatFileSize(totalSize)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* File List */}
        <div className="lg:col-span-3 space-y-6">
          {/* Download Button */}
          <div className="bg-white border border-slate-200 rounded-none p-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-semibold text-slate-900">{t('products.download.availableFiles')}</h2>
                <p className="text-sm text-slate-500 mt-1">
                  {filteredFiles.length} {t('products.download.files')} ({formatFileSize(totalSize)})
                </p>
              </div>
              <button
                onClick={handleBatchDownload}
                disabled={filteredFiles.length === 0 || !isAuthenticated}
                className="flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-none hover:bg-blue-700 disabled:bg-slate-300 disabled:cursor-not-allowed transition-colors font-medium"
              >
                <Download className="w-5 h-5" />
                {t('products.download.batchDownload')}
              </button>
            </div>
          </div>

          {/* Files by Year */}
          {filesByYear.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-none p-12 text-center">
              <HardDrive className="w-12 h-12 text-slate-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-slate-900 mb-2">
                {language === 'cn' ? '没有找到匹配的文件' : 'No matching files found'}
              </h3>
              <p className="text-slate-500">
                {language === 'cn' ? '请尝试调整筛选条件' : 'Try adjusting your filter criteria'}
              </p>
            </div>
          ) : (
            filesByYear.map(({ year, files }) => (
              <div key={year} className="bg-white border border-slate-200 rounded-none overflow-hidden">
                <div className="bg-slate-50 border-b border-slate-200 px-5 py-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-slate-600" />
                    <span className="font-semibold text-slate-900">{formatYearLabel(year, language)}</span>
                  </div>
                  <span className="text-sm text-slate-500">
                    {files.length} {t('products.download.files')}
                  </span>
                </div>

                <div className="divide-y divide-slate-100">
                  {files.map(file => (
                    <div
                      key={file.id}
                      className="px-5 py-4 flex items-center justify-between hover:bg-slate-50 transition-colors"
                    >
                      <div className="flex items-center gap-4 min-w-0 flex-1">
                        <FileType className="w-8 h-8 text-blue-500 flex-shrink-0" />
                        <div className="min-w-0">
                          <div className="font-mono text-sm text-slate-900 truncate">{file.filename}</div>
                          <div className="flex items-center gap-3 text-xs text-slate-500 mt-1">
                            <span>{formatFileSize(file.size)}</span>
                            <span className="px-1.5 py-0.5 bg-slate-100 rounded-none">{file.format}</span>
                            {file.variableId && (
                              <span className="text-blue-600">
                                {file.variableId}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <button
                        onClick={() => handleDownloadFile(file)}
                        disabled={!isAuthenticated}
                        className="ml-4 flex items-center gap-1 px-3 py-1.5 text-sm text-blue-600 hover:bg-blue-50 rounded-none disabled:text-slate-400 disabled:hover:bg-transparent transition-colors"
                      >
                        <Download className="w-4 h-4" />
                        {t('products.download.download')}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
