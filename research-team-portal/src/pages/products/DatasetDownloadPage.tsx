import React, { useEffect, useState, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Download, Calendar, FileType, HardDrive, ChevronDown, ChevronRight } from 'lucide-react';
import { Dataset, DatasetFile, DatasetVariable } from '../../types/dataset';
import { datasetService } from '../../services/datasetService';
import { API_BASE_URL } from '../../services/httpClient';
import { RoutePath } from '../../types';
import { useLanguage } from '../../contexts/LanguageContext';
import { useAuth } from '../../contexts/AuthContext';

// 从变量名中提取父级变量名（用于分组）
// 例如: clay_0-5cm_mean -> clay, soil_5-15cm_mean -> soil
// 处理带年份后缀的情况: clay_0-5cm_mean_2020 -> clay / 0-5cm_mean
const extractParentVariable = (varName: string): { parent: string; child: string | null } => {
  // 1. 先去掉年份后缀 (4位数字结尾，如 _2020)
  let name = varName.replace(/_(\d{4})$/, '');
  // 2. 匹配深度模式: _数字-cm_ 或 _数字-min数字-cm_ 或 _bulk_density_
  const depthPattern = /_(\d+[-\d]*cm|bulk_density)_/i;
  const match = name.match(depthPattern);

  if (match) {
    const parent = name.substring(0, match.index!);
    const child = name.substring(match.index! + 1); // 保留完整的后缀（不含前导下划线）
    return { parent, child };
  }

  // 如果没有匹配到深度模式，返回原变量名作为父级
  return { parent: name, child: null };
};

const formatFileSize = (bytes: number): string => {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  if (bytes < 1024 * 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  return (bytes / (1024 * 1024 * 1024)).toFixed(2) + ' GB';
};

const formatYearLabel = (year: number, language: string): string => {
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

export const DatasetDownloadPage: React.FC = () => {
  const navigate = useNavigate();
  const { datasetId } = useParams<{ datasetId: string }>();
  const { language, t } = useLanguage();
  const { isAuthenticated } = useAuth();

  const [dataset, setDataset] = useState<Dataset | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [showLoginHint, setShowLoginHint] = useState(false);

  // 筛选状态 - 使用 Set<string> 存储变量名
  const [selectedYears, setSelectedYears] = useState<number[]>([]);
  const [selectedVariables, setSelectedVariables] = useState<Set<string>>(new Set());
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set());

  // 加载数据集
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
      // 从实际文件 year 字段获取所有可用年份
      const allYears = dataset.files?.map(f => f.year) || [];
      setSelectedYears([...new Set(allYears)]);

      // 获取所有变量名（去重后的）
      const downloadableVariableNames = new Set((dataset.files || []).map(file => file.variableId));
      setSelectedVariables(
        new Set((dataset.variables || [])
          .filter(variable => downloadableVariableNames.has(variable.name))
          .map(variable => variable.name))
      );
    }
  }, [dataset]);

  // 获取所有可用年份（从实际文件的 year 字段提取，0 表示静态数据）
  const availableYears = useMemo(() => {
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

  // 获取扁平化的所有变量（去重后的）
  const availableVariables = useMemo(() => {
    if (!dataset?.variables || !dataset.files) return [];
    const downloadableVariableNames = new Set(dataset.files.map(file => file.variableId));
    return dataset.variables.filter(variable => downloadableVariableNames.has(variable.name));
  }, [dataset]);

  // 获取所有变量（分组形式）
  const variableGroups = useMemo(() => {
    if (!availableVariables.length) return [];

    const groups: Record<string, { parent: string; children: DatasetVariable[] }> = {};

    availableVariables.forEach(variable => {
      const { parent } = extractParentVariable(variable.name);

      if (!groups[parent]) {
        groups[parent] = { parent, children: [] };
      }
      groups[parent].children.push(variable);
    });

    // 对每个组的子变量按名称排序
    Object.values(groups).forEach(group => {
      group.children.sort((a, b) => a.name.localeCompare(b.name));
    });

    // 按父级名称排序
    return Object.values(groups).sort((a, b) => a.parent.localeCompare(b.parent));
  }, [availableVariables]);

  // 根据筛选条件获取文件
  const filteredFiles = useMemo(() => {
    if (!dataset?.files || !dataset.variables) return [];
    if (selectedYears.length === 0 || selectedVariables.size === 0) return [];

    const selectedYearSet = new Set(selectedYears);
    return dataset.files.filter(file => {
      // 按年份筛选
      if (!selectedYearSet.has(file.year)) {
        return false;
      }

      // 按变量筛选 - file.variableId 直接是变量名
      if (!selectedVariables.has(file.variableId)) {
        return false;
      }

      return true;
    });

  }, [dataset, selectedYears, selectedVariables]);

  const selectedAvailableVariableCount = useMemo(() => {
    return availableVariables.filter(variable => selectedVariables.has(variable.name)).length;
  }, [availableVariables, selectedVariables]);

  const allYearsSelected = availableYears.length > 0 && selectedYears.length === availableYears.length;
  const allVariablesSelected = availableVariables.length > 0 && selectedAvailableVariableCount === availableVariables.length;

  const selectedYearsDisplay = useMemo(() => {
    if (selectedYears.length === 0) {
      return language === 'cn' ? '未选择' : 'None';
    }

    const sortedYears = [...selectedYears].sort((a, b) => b - a);
    const labels = sortedYears.map(year => formatYearLabel(year, language));
    if (sortedYears.length <= 6) {
      return labels.join(', ');
    }

    return `${labels.slice(0, 4).join(', ')} ... ${labels[labels.length - 1]}`;
  }, [language, selectedYears]);

  // 按年份分组文件
  const filesByYear = useMemo(() => {
    const grouped: Record<number, DatasetFile[]> = {};
    filteredFiles.forEach(file => {
      if (!grouped[file.year]) {
        grouped[file.year] = [];
      }
      grouped[file.year].push(file);
    });
    // 按年份降序排列
    return Object.entries(grouped)
      .sort(([a], [b]) => Number(b) - Number(a))
      .map(([year, files]) => ({
        year: Number(year),
        files: files.sort((a, b) => a.filename.localeCompare(b.filename))
      }));
  }, [filteredFiles]);

  // 切换年份选择
  const toggleYear = (year: number) => {
    setSelectedYears(prev =>
      prev.includes(year)
        ? prev.filter(y => y !== year)
        : [...prev, year]
    );
  };

  // 全选/取消全选年份
  const toggleAllYears = () => {
    if (allYearsSelected) {
      setSelectedYears([]);
    } else {
      setSelectedYears([...availableYears]);
    }
  };

  // 全选/取消全选变量
  const toggleAllVariables = () => {
    if (allVariablesSelected) {
      setSelectedVariables(new Set());
    } else {
      setSelectedVariables(new Set(availableVariables.map(v => v.name)));
    }
  };

  // 切换变量组展开/折叠
  const toggleGroupExpanded = (parent: string) => {
    setExpandedGroups(prev => {
      const next = new Set(prev);
      if (next.has(parent)) {
        next.delete(parent);
      } else {
        next.add(parent);
      }
      return next;
    });
  };

  // 切换整个变量组的选择
  const toggleVariableGroup = (children: DatasetVariable[]) => {
    const childNames = children.map(v => v.name);
    const allSelected = childNames.every(name => selectedVariables.has(name));

    setSelectedVariables(prev => {
      if (allSelected) {
        // 取消选择组内所有变量
        const next = new Set(prev);
        childNames.forEach(name => next.delete(name));
        return next;
      } else {
        // 选择组内所有变量
        const next = new Set(prev);
        childNames.forEach(name => next.add(name));
        return next;
      }
    });
  };

  // 切换单个变量选择
  const toggleVariable = (variableName: string) => {
    setSelectedVariables(prev => {
      const next = new Set(prev);
      if (next.has(variableName)) {
        next.delete(variableName);
      } else {
        next.add(variableName);
      }
      return next;
    });
  };

  // 下载单个文件
  const handleDownloadFile = (file: DatasetFile) => {
    if (!isAuthenticated) {
      setShowLoginHint(true);
      return;
    }
    const downloadUrl = `${API_BASE_URL}/datasets/${datasetId}/files/${file.id}/download`;
    triggerDownload(downloadUrl, file.filename);
  };

  // 批量下载（目前是逐个下载）
  const handleBatchDownload = () => {
    if (!isAuthenticated) {
      setShowLoginHint(true);
      return;
    }

    // 逐个下载文件
    filteredFiles.forEach((file, index) => {
      setTimeout(() => {
        const downloadUrl = `${API_BASE_URL}/datasets/${datasetId}/files/${file.id}/download`;
        triggerDownload(downloadUrl, file.filename);
      }, index * 500); // 间隔500ms避免浏览器阻止
    });
  };

  // 获取选中文件的总大小
  const totalSize = useMemo(() => {
    return filteredFiles.reduce((sum, file) => sum + file.size, 0);
  }, [filteredFiles]);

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
          <HardDrive className="w-16 h-16 text-slate-300 mx-auto mb-4" />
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

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Back Button */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        <button
          onClick={() => navigate(`${RoutePath.DATASETS}/${datasetId}`)}
          className="flex items-center text-slate-600 hover:text-blue-600 mb-4 transition-colors"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          {language === 'cn' ? '返回数据集详情' : 'Back to dataset detail'}
        </button>
      </div>

      {/* Page Header */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <h1 className="text-2xl font-bold text-slate-900">
            {language === 'cn' ? '数据下载' : 'Data Download'}
          </h1>
          <p className="text-slate-600 mt-1">
            {dataset.name} <span className="text-slate-400">v{dataset.version}</span>
          </p>
        </div>
      </div>

      {/* Login Hint */}
      {showLoginHint && !isAuthenticated && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
          <div className="rounded-none border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
            <div className="font-semibold mb-1">
              {language === 'cn' ? '登录后即可下载' : 'Login required to download'}
            </div>
            <div className="text-amber-800 mb-3">
              {language === 'cn'
                ? '请先登录后再下载数据文件。'
                : 'Please login before downloading data files.'}
            </div>
            <button
              onClick={() => navigate(RoutePath.LOGIN)}
              className="inline-flex items-center justify-center px-3 py-1.5 rounded-none bg-amber-600 text-white hover:bg-amber-700"
            >
              {language === 'cn' ? '去登录' : 'Go to login'}
            </button>
          </div>
        </div>
      )}

      {/* Main Content Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Main Column: Variable Filter (Top) + Year Selection (Bottom) + File List */}
          <div className="lg:col-span-3 space-y-6">
            {/* Variable Filter - Top Section */}
            <div className="bg-white rounded-none border border-slate-200 p-5">
              <div className="flex items-center gap-2 mb-4">
                <FileType className="w-5 h-5 text-slate-600" />
                <h2 className="font-semibold text-slate-900">
                  {language === 'cn' ? '变量筛选' : 'Variable Filter'}
                </h2>
                <button
                  onClick={toggleAllVariables}
                  className="ml-auto text-xs text-blue-600 hover:text-blue-700"
                >
                  {allVariablesSelected
                    ? language === 'cn' ? '取消全选' : 'Deselect All'
                    : language === 'cn' ? '全选' : 'Select All'}
                </button>
              </div>
              <div className="max-h-64 overflow-y-auto pr-2">
                {variableGroups.map(group => {
                  const isExpanded = expandedGroups.has(group.parent);
                  const childNames = group.children.map(v => v.name);
                  const allChildrenSelected = childNames.every(name => selectedVariables.has(name));
                  const someChildrenSelected = childNames.some(name => selectedVariables.has(name));

                  return (
                    <div key={group.parent} className="mb-2">
                      {/* Parent/Group Header */}
                      <div className="flex items-center gap-2 py-2 px-3 rounded-none bg-slate-50 border border-slate-100">
                        <button
                          onClick={() => toggleGroupExpanded(group.parent)}
                          className="p-0.5 hover:bg-slate-200 rounded-none transition-colors"
                        >
                          {isExpanded ? (
                            <ChevronDown className="w-4 h-4 text-slate-500" />
                          ) : (
                            <ChevronRight className="w-4 h-4 text-slate-500" />
                          )}
                        </button>
                        <input
                          type="checkbox"
                          checked={allChildrenSelected}
                          ref={el => { if (el) el.indeterminate = someChildrenSelected && !allChildrenSelected; }}
                          onChange={() => toggleVariableGroup(group.children)}
                          className="rounded-none border-slate-300 text-blue-600 focus:ring-blue-500"
                        />
                        <span className="text-sm font-semibold text-slate-800 font-mono">{group.parent}</span>
                        <span className="text-xs text-slate-400 ml-1">
                          ({group.children.length} {language === 'cn' ? '个子变量' : 'sub-vars'})
                        </span>
                      </div>

                      {/* Children Variables */}
                      {isExpanded && (
                        <div className="ml-6 mt-1 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                          {group.children.map(variable => (
                            <label
                              key={variable.name}
                              className="flex items-center gap-2 py-2 px-3 rounded-none hover:bg-slate-50 cursor-pointer border border-slate-100"
                            >
                              <input
                                type="checkbox"
                                checked={selectedVariables.has(variable.name)}
                                onChange={() => toggleVariable(variable.name)}
                                className="rounded-none border-slate-300 text-blue-600 focus:ring-blue-500"
                              />
                              <div className="min-w-0">
                                <span className="text-sm text-slate-700 font-mono truncate block">{variable.name}</span>
                                {variable.unit && (
                                  <span className="text-xs text-slate-400">({variable.unit})</span>
                                )}
                              </div>
                            </label>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Year Selection - Bottom Section */}
            <div className="bg-white rounded-none border border-slate-200 p-5">
              <div className="flex items-center gap-2 mb-4">
                <Calendar className="w-5 h-5 text-slate-600" />
                <h2 className="font-semibold text-slate-900">
                  {language === 'cn' ? '年份选择' : 'Year Selection'}
                </h2>
                <button
                  onClick={toggleAllYears}
                  className="ml-auto text-xs text-blue-600 hover:text-blue-700"
                >
                  {allYearsSelected
                    ? language === 'cn' ? '取消全选' : 'Deselect All'
                    : language === 'cn' ? '全选' : 'Select All'}
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5">
                {availableYears.map(year => (
                  <label
                    key={year}
                    className="flex h-10 items-center gap-2 rounded-none border border-slate-100 px-3 hover:bg-slate-50 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={selectedYears.includes(year)}
                      onChange={() => toggleYear(year)}
                      className="rounded-none border-slate-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-sm tabular-nums text-slate-700">{formatYearLabel(year, language)}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* Right Sidebar: Download Info */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-none border border-slate-200 p-5 sticky top-24">
              <div className="flex items-center gap-2 mb-4">
                <Download className="w-5 h-5 text-slate-600" />
                <h2 className="font-semibold text-slate-900">
                  {language === 'cn' ? '下载信息' : 'Download Info'}
                </h2>
              </div>

              {/* Selected Summary */}
              <div className="space-y-4">
                <div className="p-4 bg-slate-50 rounded-none">
                  <div className="text-sm text-slate-500 mb-2">
                    {language === 'cn' ? '已选择文件' : 'Selected Files'}
                  </div>
                  <div className="text-3xl font-bold text-slate-900">{filteredFiles.length}</div>
                  <div className="text-sm text-slate-500 mt-1">
                    {language === 'cn' ? '个文件' : 'files'}
                  </div>
                </div>

                <div className="p-4 bg-slate-50 rounded-none">
                  <div className="text-sm text-slate-500 mb-2">
                    {language === 'cn' ? '总大小' : 'Total Size'}
                  </div>
                  <div className="text-3xl font-bold text-slate-900">{formatFileSize(totalSize)}</div>
                </div>

                <div className="p-4 bg-slate-50 rounded-none">
                  <div className="text-sm text-slate-500 mb-2">
                    {language === 'cn' ? '已选年份' : 'Selected Years'}
                  </div>
                  <div className="text-lg font-bold leading-snug text-slate-900">
                    {selectedYearsDisplay}
                  </div>
                </div>

                <div className="p-4 bg-slate-50 rounded-none">
                  <div className="text-sm text-slate-500 mb-2">
                    {language === 'cn' ? '已选变量' : 'Selected Variables'}
                  </div>
                  <div className="text-lg font-bold text-slate-900">
                    {selectedAvailableVariableCount}
                  </div>
                </div>
              </div>

              {/* Selected File Names */}
              {filteredFiles.length > 0 && (
                <div className="mt-4">
                  <div className="text-sm font-medium text-slate-700 mb-2">
                    {language === 'cn' ? '已选文件列表' : 'Selected File List'}
                  </div>
                  <div className="max-h-48 overflow-y-auto border border-slate-200 rounded-none">
                    {filteredFiles.map(file => (
                      <div
                        key={file.id}
                        className="flex items-center gap-2 px-3 py-2 hover:bg-slate-50 border-b border-slate-100 last:border-b-0"
                      >
                        <FileType className="w-4 h-4 text-blue-500 flex-shrink-0" />
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-mono text-slate-700 truncate">{file.filename}</div>
                          <div className="text-xs text-slate-400">{formatFileSize(file.size)}</div>
                        </div>
                        <button
                          onClick={() => handleDownloadFile(file)}
                          disabled={!isAuthenticated}
                          className="p-1 text-blue-600 hover:bg-blue-50 rounded-none disabled:text-slate-300"
                          title={language === 'cn' ? '下载' : 'Download'}
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Batch Download Button */}
              <button
                onClick={handleBatchDownload}
                disabled={filteredFiles.length === 0 || !isAuthenticated}
                className="w-full mt-6 flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-none hover:bg-blue-700 disabled:bg-slate-300 disabled:cursor-not-allowed transition-colors font-medium"
              >
                <Download className="w-5 h-5" />
                {language === 'cn' ? '批量下载' : 'Batch Download'}
              </button>

              {/* File Format Info */}
              <div className="mt-6 pt-4 border-t border-slate-200">
                <div className="text-xs text-slate-500 space-y-1">
                  <div className="flex justify-between">
                    <span>{language === 'cn' ? '数据格式' : 'Format'}:</span>
                    <span className="font-medium">{dataset.format || 'NetCDF'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>{language === 'cn' ? '空间分辨率' : 'Resolution'}:</span>
                    <span className="font-medium">{dataset.resolution || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>{language === 'cn' ? '更新频率' : 'Update'}:</span>
                    <span className="font-medium">{dataset.updateFrequency || 'N/A'}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
