import React, { useEffect, useState, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Download, FileText, Code, Database, Lock, ChevronRight, FolderOpen, Folder } from 'lucide-react';
import { ModelItem, ModelFileItem } from '../../types/models';
import { apiService } from '../../services/apiService';
import { API_BASE_URL } from '../../services/httpClient';
import { useLanguage } from '../../contexts/LanguageContext';

const FILE_TYPE_CONFIG: Record<string, {
  icon: React.ReactNode;
  label: { en: string; cn: string };
  color: { bg: string; border: string };
}> = {
  DOCUMENT: {
    icon: <FileText size={20} className="text-blue-600" />,
    label: { en: 'Documents', cn: '文档与指南' },
    color: { bg: 'bg-blue-50', border: 'border-blue-200' },
  },
  SOURCE_CODE: {
    icon: <Code size={20} className="text-indigo-600" />,
    label: { en: 'Source Code', cn: '源代码' },
    color: { bg: 'bg-indigo-50', border: 'border-indigo-200' },
  },
  DATA: {
    icon: <Database size={20} className="text-teal-600" />,
    label: { en: 'Data Files', cn: '模型数据' },
    color: { bg: 'bg-teal-50', border: 'border-teal-200' },
  },
};

const FILE_TYPE_ORDER = ['DOCUMENT', 'SOURCE_CODE', 'DATA'] as const;

/** 递归计算文件树中的实际文件数（不包含目录） */
const countAllFiles = (files: ModelFileItem[]): number => {
  let count = 0;
  for (const f of files) {
    if (f.isDirectory && f.children && f.children.length > 0) {
      count += countAllFiles(f.children);
    } else if (!f.isDirectory) {
      count += 1;
    }
  }
  return count;
};

/** 递归渲染文件树节点 */
const FileTreeNode: React.FC<{
  file: ModelFileItem;
  modelId: number;
  labels: ReturnType<typeof useModelDetailLabels>;
  depth: number;
}> = ({ file, modelId, labels, depth }) => {
  const [expanded, setExpanded] = useState(false);

  const handleDownload = (fileId: number) => {
    window.open(`${API_BASE_URL}/models/${modelId}/files/${fileId}/download`, '_blank');
  };

  if (file.isDirectory) {
    const hasChildren = file.children && file.children.length > 0;
    return (
      <div>
        <button
          onClick={() => setExpanded(!expanded)}
          className="w-full flex items-center px-5 py-3 hover:bg-slate-50 transition-colors text-left"
        >
          <span className="mr-2">{expanded ? <FolderOpen size={18} className="text-amber-500" /> : <Folder size={18} className="text-amber-500" />}</span>
          <span className="flex-1 text-sm font-medium text-slate-800 truncate">{file.fileName}</span>
          {file.description && (
            <span className="text-xs text-slate-400 ml-2 truncate max-w-xs">{file.description}</span>
          )}
          <span className="ml-2 text-xs text-slate-400 bg-slate-100 px-2 py-0.5 rounded-none">
            {hasChildren ? countAllFiles(file.children) : 0}
          </span>
          <ChevronRight size={16} className={`ml-2 text-slate-400 transition-transform ${expanded ? 'rotate-90' : ''}`} />
        </button>
        {expanded && hasChildren && (
          <div className="border-l-2 border-slate-100 ml-6">
            {file.children!.filter(f => f.isDirectory).map(c => (
              <FileTreeNode key={c.id} file={c} modelId={modelId} labels={labels} depth={depth + 1} />
            ))}
            {file.children!.filter(f => !f.isDirectory).map(c => (
              <div key={c.id} className="flex items-center px-5 py-2.5 hover:bg-slate-50 transition-colors">
                <span className="mr-2 opacity-0"><FileText size={16} /></span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-slate-700 truncate">{c.fileName}</p>
                  {c.description && <p className="text-xs text-slate-400 mt-0.5 line-clamp-1">{c.description}</p>}
                </div>
                <div className="ml-3 flex-shrink-0">
                  {c.accessLevel === 'RESTRICTED' ? (
                    <div className="flex items-center gap-1 text-xs text-amber-600">
                      <Lock size={12} /><span>{labels.restricted}</span>
                    </div>
                  ) : (
                    <button
                      onClick={() => handleDownload(c.id)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 bg-blue-600 text-white text-xs font-medium rounded-none hover:bg-blue-700 transition-colors"
                    >
                      <Download size={12} />
                      {labels.download}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // 叶子节点（非目录）—— 顶层叶子文件直接显示在父级列表中
  return (
    <div className="flex items-center px-5 py-3 hover:bg-slate-50 transition-colors">
      <FileText size={18} className="text-slate-400 mr-2" />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-slate-800 truncate">{file.fileName}</p>
        {file.description && <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">{file.description}</p>}
      </div>
      <div className="ml-3 flex-shrink-0">
        {file.accessLevel === 'RESTRICTED' ? (
          <div className="flex items-center gap-1 text-xs text-amber-600">
            <Lock size={14} /><span>{labels.restricted}</span>
          </div>
        ) : (
          <button
            onClick={() => handleDownload(file.id)}
            className="inline-flex items-center gap-1 px-3 py-1.5 bg-blue-600 text-white text-xs font-medium rounded-none hover:bg-blue-700 transition-colors"
          >
            <Download size={14} />
            {labels.download}
          </button>
        )}
      </div>
    </div>
  );
};

function useModelDetailLabels(language: string) {
  return useMemo(() => ({
    back: language === 'cn' ? '返回模式列表' : 'Back to model list',
    notFoundTitle: language === 'cn' ? '模式未找到' : 'Model not found',
    notFoundBack: language === 'cn' ? '返回' : 'Go back',
    overview: language === 'cn' ? '模式简介' : 'Model Overview',
    basicInfo: language === 'cn' ? '基本信息' : 'Basic Information',
    version: language === 'cn' ? '版本' : 'Version',
    totalFiles: language === 'cn' ? '文件总数' : 'Total Files',
    documents: language === 'cn' ? '文档' : 'Documents',
    sourceCode: language === 'cn' ? '源代码' : 'Source Code',
    dataFiles: language === 'cn' ? '模型数据' : 'Data',
    restricted: language === 'cn' ? '受限' : 'Restricted',
    restrictedTitle: language === 'cn' ? '受限文件说明' : 'Restricted Files Notice',
    restrictedNote: language === 'cn'
      ? '部分文件（CaMa-Flood 相关）需联系开发者获取授权。请联系 Dai Yamazaki（JAMSTEC — 日本海洋地球科学技术机构）：d-yamazaki@jamstec.go.jp。'
      : 'Some files (CaMa-Flood related) require direct authorization from the developer. Please contact Dai Yamazaki (JAMSTEC — Japan Agency for Marine-Earth Science and Technology): d-yamazaki@jamstec.go.jp.',
    download: language === 'cn' ? '下载' : 'Download',
    pieceLabel: language === 'cn' ? '个文件' : (count: number) => count === 1 ? 'file' : 'files',
  }), [language]);
}

export const ModelDetailPage: React.FC = () => {
  const navigate = useNavigate();
  const { modelId } = useParams<{ modelId: string }>();
  const { language } = useLanguage();

  const [model, setModel] = useState<ModelItem | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchModel = async () => {
      if (!modelId) return;
      setLoading(true);
      try {
        const allModels = await apiService.getModels();
        const found = allModels.find(m => m.id === parseInt(modelId));
        setModel(found || null);
      } catch (error) {
        console.error('Failed to fetch model:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchModel();
  }, [modelId]);

  const hasRestricted = useMemo(
    () => model?.files.some(f => f.accessLevel === 'RESTRICTED') ?? false,
    [model]
  );

  const labels = useModelDetailLabels(language);

  /** 按类型分组（DATA 类型可能有 children 树） */
  const grouped = useMemo(() => {
    if (!model) return {} as Record<string, ModelFileItem[]>;
    const groups: Record<string, ModelFileItem[]> = {};
    FILE_TYPE_ORDER.forEach(type => { groups[type] = []; });
    model.files.forEach(file => {
      if (groups[file.fileType]) groups[file.fileType].push(file);
    });
    return groups;
  }, [model]);

  /** 递归统计各类文件数 */
  const fileCounts = useMemo(() => {
    const counts: Record<string, number> = { DOCUMENT: 0, SOURCE_CODE: 0, DATA: 0 };
    for (const type of FILE_TYPE_ORDER) {
      counts[type] = countAllFiles(grouped[type] || []);
    }
    counts['TOTAL'] = counts['DOCUMENT'] + counts['SOURCE_CODE'] + counts['DATA'];
    return counts;
  }, [grouped]);

  const pieceLabel = labels.pieceLabel;

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!model) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <Code className="w-16 h-16 text-slate-300 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-slate-900 mb-2">{labels.notFoundTitle}</h2>
          <button
            onClick={() => navigate('/products', { state: { fromModelDetail: true } })}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-none hover:bg-blue-700"
          >
            {labels.notFoundBack}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        <button
          onClick={() => navigate('/products', { state: { fromModelDetail: true } })}
          className="flex items-center text-slate-600 hover:text-blue-600 mb-4 transition-colors"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          {labels.back}
        </button>
      </div>

      <div className="relative h-72 md:h-80 overflow-hidden bg-slate-800">
        {model.coverImageUrl ? (
          <img src={model.coverImageUrl} alt={model.name} className="w-full h-full object-cover opacity-60" />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-slate-700 to-slate-900" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 via-slate-900/40 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8">
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-wrap items-center gap-3 mb-3">
              {model.version && (
                <span className="px-3 py-1 rounded-none text-sm font-medium bg-blue-600/90 text-white">v{model.version}</span>
              )}
            </div>
            <h1 className="text-2xl md:text-4xl font-bold text-white">{model.name}</h1>
            {model.fullName && <p className="text-slate-300 mt-2 text-sm md:text-base">{model.fullName}</p>}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            {model.description && (
              <section className="bg-white rounded-none border border-slate-200 p-6">
                <h2 className="text-xl font-semibold text-slate-900 mb-4">{labels.overview}</h2>
                <p className="text-slate-600 leading-relaxed whitespace-pre-line">{model.description}</p>
              </section>
            )}

            {FILE_TYPE_ORDER.map(type => {
              const files = grouped[type];
              if (!files || files.length === 0) return null;
              const config = FILE_TYPE_CONFIG[type];

              // DATA 类型渲染为文件树，其他类型保持扁平
              const isData = type === 'DATA';

              return (
                <section key={type} className="bg-white rounded-none border border-slate-200 overflow-hidden">
                  <div className={`flex items-center gap-3 px-6 py-4 border-b border-slate-200 ${config.color.bg}`}>
                    {config.icon}
                    <h2 className="text-lg font-semibold text-slate-800">{config.label[language === 'cn' ? 'cn' : 'en']}</h2>
                    <span className="ml-auto text-xs text-slate-500 bg-white px-2 py-0.5 rounded-none border border-slate-200">
                      {fileCounts[type]} {typeof pieceLabel === 'function' ? pieceLabel(fileCounts[type]) : pieceLabel}
                    </span>
                  </div>

                  {isData ? (
                    /* DATA 文件树 */
                    <div className="divide-y divide-slate-100">
                      {files.map(file => (
                        <FileTreeNode
                          key={file.id}
                          file={file}
                          modelId={model.id}
                          labels={labels}
                          depth={0}
                        />
                      ))}
                    </div>
                  ) : (
                    /* DOCUMENT / SOURCE_CODE 扁平列表 */
                    <div className="divide-y divide-slate-100">
                      {files.map(file => (
                        <div key={file.id} className="flex items-center px-6 py-4 hover:bg-slate-50 transition-colors">
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-slate-800 truncate">{file.fileName}</p>
                            {file.description && (
                              <p className="text-xs text-slate-500 mt-1 line-clamp-2">{file.description}</p>
                            )}
                          </div>
                          <div className="ml-4 flex-shrink-0">
                            {file.accessLevel === 'RESTRICTED' ? (
                              <div className="flex items-center gap-2 text-xs text-amber-600 bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-none">
                                <Lock size={14} />
                                <span>{labels.restricted}</span>
                              </div>
                            ) : (
                              <button
                                onClick={() => window.open(`${API_BASE_URL}/models/${model.id}/files/${file.id}/download`, '_blank')}
                                className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-none hover:bg-blue-700 transition-colors shadow-sm"
                              >
                                <Download size={16} />
                                {labels.download}
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              );
            })}

            {hasRestricted && (
              <div className="bg-amber-50 border border-amber-200 rounded-none p-6">
                <div className="flex items-start gap-3">
                  <Lock size={20} className="text-amber-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <h3 className="text-sm font-semibold text-amber-800 mb-1">{labels.restrictedTitle}</h3>
                    <p className="text-sm text-amber-700 leading-relaxed">{labels.restrictedNote}</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          <aside className="space-y-6">
            <section className="bg-white rounded-none border border-slate-200 p-6">
              <h3 className="text-lg font-semibold text-slate-900 mb-4">{labels.basicInfo}</h3>
              <div className="space-y-3 text-sm">
                {model.version && (
                  <div className="flex justify-between">
                    <span className="text-slate-500">{labels.version}</span>
                    <span className="font-medium text-slate-800">v{model.version}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-slate-500">{labels.totalFiles}</span>
                  <span className="font-medium text-slate-800">{fileCounts['TOTAL']}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">{labels.documents}</span>
                  <span className="font-medium text-slate-800">{fileCounts['DOCUMENT']}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">{labels.sourceCode}</span>
                  <span className="font-medium text-slate-800">{fileCounts['SOURCE_CODE']}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">{labels.dataFiles}</span>
                  <span className="font-medium text-slate-800">{fileCounts['DATA']}</span>
                </div>
              </div>
            </section>
          </aside>
        </div>
      </div>
    </div>
  );
};
