import React, { useEffect, useMemo, useState } from 'react';
import {
  Archive,
  ArrowDownToLine,
  BookOpen,
  Database,
  Download,
  FileText,
  FolderOpen,
  Monitor,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../../contexts/LanguageContext';
import { useSecondaryNav } from '../../contexts/SecondaryNavContext';
import { pageContentService } from '../../services/pageContentService';
import { RoutePath } from '../../types';
import {
  getLocalizedObject,
  safeParseTrainingContent,
  TrainingDownloadCategory,
  TrainingPageContentV1,
} from '../admin/pageManagement/config';

const categoryIcons: Record<string, React.ElementType> = {
  'file-text': FileText,
  monitor: Monitor,
  database: Database,
  'book-open': BookOpen,
  archive: Archive,
};

const categoryTones: Record<string, string> = {
  blue: 'border-sky-200 bg-sky-50 text-sky-700',
  emerald: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  purple: 'border-violet-200 bg-violet-50 text-violet-700',
};

export const TrainingDownloadPage: React.FC = () => {
  const { language } = useLanguage();
  const navigate = useNavigate();
  const { activeKey, setItems, setActiveKey } = useSecondaryNav();
  const [content, setContent] = useState<TrainingPageContentV1 | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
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
    pageContentService.getPublishedContent('training')
      .then((raw) => {
        if (!cancelled) setContent(safeParseTrainingContent(raw));
      })
      .catch((err: any) => {
        if (!cancelled) {
          setContent(null);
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

  const section = useMemo(() => getLocalizedObject(content?.download, lang), [content, lang]);
  const categories = section.categories || [];

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <header className="max-w-3xl">
          <div className="inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.16em] text-sky-700">
            <FolderOpen className="h-4 w-4" />
            {lang === 'cn' ? '培训班资料' : 'Training Resources'}
          </div>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
            {lang === 'cn' ? '资料下载' : 'Download Materials'}
          </h1>
          <p className="mt-3 text-base leading-7 text-slate-600">
            {lang === 'cn' ? '集中获取培训班公开课程资料、软件工具与示例数据。' : 'Access public course materials, software tools, and sample data for the training program.'}
          </p>
        </header>

        {error ? <div className="mt-8 rounded-none border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-700">{error}</div> : null}
        {isLoading ? <div className="mt-10 text-sm text-slate-500">{lang === 'cn' ? '正在加载资料...' : 'Loading materials...'}</div> : null}
        {!isLoading && !error && categories.length === 0 ? (
          <div className="mt-10 rounded-none border border-slate-200 bg-white px-6 py-12 text-center text-sm text-slate-500">{lang === 'cn' ? '暂无公开资料。' : 'No public materials are available.'}</div>
        ) : null}

        {!isLoading && categories.length > 0 ? (
          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            {categories.map((category: TrainingDownloadCategory, index) => {
              const Icon = categoryIcons[category.iconKey || ''] || FileText;
              const tone = categoryTones[category.color || 'blue'] || categoryTones.blue;
              return (
                <section key={category.id || `${category.title}-${index}`} className="overflow-hidden rounded-none border border-slate-200 bg-white shadow-sm">
                  <div className="flex items-start gap-4 border-b border-slate-100 p-5">
                    <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-none border ${tone}`}><Icon className="h-5 w-5" /></div>
                    <div><h2 className="text-lg font-bold text-slate-950">{category.title}</h2><p className="mt-1 text-sm text-slate-500">{category.items?.length || 0} {lang === 'cn' ? '项资料' : 'items'}</p></div>
                  </div>
                  <div className="divide-y divide-slate-100">
                    {(category.items || []).map((item, itemIndex) => (
                      <div key={`${item.name}-${itemIndex}`} className="flex items-center justify-between gap-4 px-5 py-4">
                        <div className="min-w-0"><div className="truncate text-sm font-semibold text-slate-800">{item.name}</div><div className="mt-1 text-xs text-slate-500">{item.format || 'FILE'}{item.size ? ` · ${item.size}` : ''}</div></div>
                        <span className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold text-slate-400" title={lang === 'cn' ? '资料下载链接由管理员配置' : 'Download links are configured by administrators'}><Download className="h-4 w-4" /><span className="sr-only"><ArrowDownToLine />{lang === 'cn' ? '下载' : 'Download'}</span></span>
                      </div>
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        ) : null}

        {section.note?.description ? <aside className="mt-8 flex gap-3 rounded-none border border-sky-100 bg-sky-50/70 px-5 py-4 text-sm leading-6 text-slate-600"><BookOpen className="mt-1 h-4 w-4 shrink-0 text-sky-700" /><div><strong className="font-semibold text-slate-800">{section.note.title}</strong><p>{section.note.description}</p></div></aside> : null}
      </div>
    </div>
  );
};
