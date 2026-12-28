import React, { useEffect, useMemo, useState } from 'react';
import { BookOpen, Download, ExternalLink, FileText, FolderOpen, LoaderCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../../contexts/LanguageContext';
import { useSecondaryNav } from '../../contexts/SecondaryNavContext';
import { trainingService, type TrainingMaterial } from '../../services/trainingService';
import { RoutePath } from '../../types';

function formatFileSize(size?: number | null, format?: string | null): string {
  const label = format || 'FILE';
  if (!size || size <= 0) return label;
  if (size < 1024 * 1024) return `${label} · ${(size / 1024).toFixed(1)} KB`;
  return `${label} · ${(size / (1024 * 1024)).toFixed(2)} MB`;
}

export const TrainingDownloadPage: React.FC = () => {
  const { language } = useLanguage();
  const navigate = useNavigate();
  const { activeKey, setItems, setActiveKey } = useSecondaryNav();
  const [materials, setMaterials] = useState<TrainingMaterial[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyKey, setBusyKey] = useState<string | null>(null);

  const handleDownload = async (item: TrainingMaterial) => {
    setBusyKey(`dl-${item.id}`);
    setError('');
    try {
      const { blob, filename } = await trainingService.fetchPublicMaterialFile(item.downloadUrl);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = item.name || filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 10000);
    } catch (err) {
      setError(err instanceof Error ? err.message : (lang === 'cn' ? '资料下载失败' : 'Download failed'));
    } finally {
      setBusyKey(null);
    }
  };

  const handleView = async (item: TrainingMaterial) => {
    const tab = window.open('', '_blank');
    setBusyKey(`view-${item.id}`);
    setError('');
    try {
      const { blob } = await trainingService.fetchPublicMaterialFile(`${item.downloadUrl}?inline=true`);
      const url = URL.createObjectURL(blob);
      if (tab) tab.location.href = url;
      else window.open(url, '_blank');
      setTimeout(() => URL.revokeObjectURL(url), 60000);
    } catch (err) {
      if (tab) tab.close();
      setError(err instanceof Error ? err.message : (lang === 'cn' ? '资料预览失败' : 'Preview failed'));
    } finally {
      setBusyKey(null);
    }
  };
  const lang = language === 'en' ? 'en' : 'cn';

  useEffect(() => {
    setItems([
      { key: 'intro', label: 'training.tab.intro' },
      { key: 'download', label: 'training.tab.download' },
    ]);
    setActiveKey('download');
  }, [setItems, setActiveKey]);

  useEffect(() => {
    if (activeKey === 'intro') {
      navigate(RoutePath.TRAINING_CLASS);
    }
  }, [activeKey, navigate]);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setError('');
    trainingService.listPublicMaterials()
      .then((result) => {
        if (!cancelled) setMaterials(result || []);
      })
      .catch((err: Error) => {
        if (!cancelled) {
          setMaterials([]);
          setError(String(err?.message || (lang === 'cn' ? '资料内容加载失败。' : 'Failed to load materials.')));
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [lang]);

  const groups = useMemo(() => {
    const map = new Map<string, TrainingMaterial[]>();
    for (const item of materials) {
      const key = item.courseName || (lang === 'cn' ? '公开资料' : 'Public Materials');
      const list = map.get(key) || [];
      list.push(item);
      map.set(key, list);
    }
    return Array.from(map.entries());
  }, [materials, lang]);

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <header className="max-w-3xl">
          <div className="inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.16em] text-sky-700">
            <FolderOpen className="h-4 w-4" />
            {lang === 'cn' ? '培训班资料' : 'Training Resources'}
          </div>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            {lang === 'cn' ? '资料下载' : 'Download Materials'}
          </h1>
          <p className="mt-3 text-base leading-7 text-slate-600">
            {lang === 'cn' ? '集中获取培训班公开课程资料、软件工具与示例数据。' : 'Access public course materials, software tools, and sample data for the training program.'}
          </p>
        </header>

        {error ? <div className="mt-8 rounded-none border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-600">{error}</div> : null}
        {isLoading ? <div className="mt-10 text-sm text-slate-500">{lang === 'cn' ? '正在加载资料...' : 'Loading materials...'}</div> : null}
        {!isLoading && !error && groups.length === 0 ? (
          <div className="mt-10 rounded-none border border-slate-200 bg-white px-6 py-12 text-center text-sm text-slate-500">{lang === 'cn' ? '暂无公开资料。' : 'No public materials are available.'}</div>
        ) : null}

        {!isLoading && groups.length > 0 ? (
          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            {groups.map(([courseName, items]) => (
              <section key={courseName} className="rounded-none border border-slate-200 bg-white">
                <div className="flex items-start gap-4 border-b border-slate-200 p-5">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-none border border-blue-100 bg-blue-50 text-blue-600">
                    <FolderOpen className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-lg font-bold text-slate-900">{courseName}</h2>
                    <p className="mt-1 text-sm text-slate-500">{items.length} {lang === 'cn' ? '项资料' : 'items'}</p>
                  </div>
                </div>
                <div className="divide-y divide-slate-100">
                  {items.map((item) => {
                    const downloadKey = `dl-${item.id}`;
                    const viewKey = `view-${item.id}`;
                    return (
                      <div key={item.id} className="flex items-center justify-between gap-4 px-5 py-4">
                        <div className="min-w-0">
                          <button
                            type="button"
                            onClick={() => void handleView(item)}
                            className="flex max-w-full items-center gap-2 text-left text-sm font-semibold text-slate-900 hover:text-blue-600"
                            title={item.name}
                          >
                            <FileText className="h-4 w-4 shrink-0 text-slate-500" />
                            <span className="truncate">{item.name}</span>
                          </button>
                          <div className="mt-1 pl-6 text-xs text-slate-500">{formatFileSize(item.fileSize, item.format)}</div>
                        </div>
                        <div className="flex shrink-0 items-center gap-3">
                          <button
                            type="button"
                            disabled={busyKey !== null}
                            onClick={() => void handleView(item)}
                            className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700 disabled:text-slate-400"
                          >
                            {busyKey === viewKey ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" /> : <ExternalLink className="h-3.5 w-3.5" />}
                            {lang === 'cn' ? '查看' : 'View'}
                          </button>
                          <button
                            type="button"
                            disabled={busyKey !== null}
                            onClick={() => void handleDownload(item)}
                            className="inline-flex items-center gap-1.5 rounded-none bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:bg-slate-400"
                          >
                            {busyKey === downloadKey ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" /> : <Download className="h-3.5 w-3.5" />}
                            {lang === 'cn' ? '下载' : 'Download'}
                          </button>
                        </div>
                      </div>
                    );
                                    })}
                </div>
              </section>
            ))}
          </div>
        ) : null}

        <aside className="mt-8 flex gap-3 rounded-none border border-sky-200 bg-sky-50 px-5 py-4 text-sm leading-6 text-slate-600">
          <BookOpen className="mt-1 h-4 w-4 shrink-0 text-sky-700" />
          <p>{lang === 'cn' ? '以上资料均来自课程已上传的真实文件，无需登录即可查看或下载。' : 'All materials above are uploaded course files and can be viewed or downloaded without signing in.'}</p>
        </aside>
      </div>
    </div>
  );
};
