import React, { useEffect, useMemo, useState } from 'react';
import { Server, BookOpen, Monitor, Layers } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { pageContentService } from '../services/pageContentService';

type InfrastructureContentShape = {
  intro: string;
  hardware: {
    hpc: {
      title: string;
      systems: Array<{
        name: string;
        specs: Array<{
          label: string;
          value: string;
        }>;
      }>;
    };
  };
  software: {
    title: string;
    categories: Array<{
      name: string;
      items: string[];
    }>;
  };
  userManuals: {
    title: string;
    items: string[];
  };
};

type InfrastructurePageContentV1 = {
  version: 1;
  intro?: {
    en?: string;
    cn?: string;
  };
  hardware?: {
    en?: InfrastructureContentShape['hardware'];
    cn?: InfrastructureContentShape['hardware'];
  };
  software?: {
    en?: InfrastructureContentShape['software'];
    cn?: InfrastructureContentShape['software'];
  };
  userManuals?: {
    en?: InfrastructureContentShape['userManuals'];
    cn?: InfrastructureContentShape['userManuals'];
  };
};

const emptyContent: InfrastructureContentShape = {
  intro: '',
  hardware: {
    hpc: {
      title: '',
      systems: [],
    },
  },
  software: {
    title: '',
    categories: [],
  },
  userManuals: {
    title: '',
    items: [],
  },
};

const safeParseInfrastructureContent = (raw: string | null | undefined): InfrastructurePageContentV1 | null => {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    if ((parsed as any).version !== 1) return null;
    return parsed as InfrastructurePageContentV1;
  } catch {
    return null;
  }
};

export const Infrastructure: React.FC = () => {
  const { language, t } = useLanguage();
  const [publishedContent, setPublishedContent] = useState<InfrastructurePageContentV1 | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    let cancelled = false;

    pageContentService
      .getPublishedContent('infrastructure')
      .then((content) => {
        const parsed = safeParseInfrastructureContent(content);
        if (!parsed) {
          throw new Error(language === 'cn' ? 'infrastructure 内容解析失败。' : 'Failed to parse infrastructure content.');
        }
        if (!cancelled) {
          setPublishedContent(parsed);
        }
      })
      .catch((error: any) => {
        if (!cancelled) {
          setPublishedContent(null);
          setLoadError(
            String(error?.message || (language === 'cn' ? 'infrastructure 内容加载失败。' : 'Failed to load infrastructure content.'))
          );
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [language]);

  const content = useMemo<InfrastructureContentShape>(() => {
    const localizedHardware = publishedContent?.hardware?.[language];
    const localizedSoftware = publishedContent?.software?.[language];
    const localizedUserManuals = publishedContent?.userManuals?.[language];

    return {
      intro: publishedContent?.intro?.[language] || '',
      hardware: localizedHardware || emptyContent.hardware,
      software: localizedSoftware || emptyContent.software,
      userManuals: localizedUserManuals || emptyContent.userManuals,
    };
  }, [language, publishedContent]);

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="bg-slate-950 py-10 text-slate-100">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h1 className="mb-2 text-2xl font-bold">{t('infra.title')}</h1>
          <p className="max-w-2xl text-sm text-slate-300">{content.intro}</p>
        </div>
      </div>

      <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
        {isLoading ? (
          <div className="rounded-none border border-slate-200 bg-white px-5 py-4 text-sm text-slate-600">
            {language === 'cn' ? '正在加载基础设施内容...' : 'Loading infrastructure content...'}
          </div>
        ) : loadError ? (
          <div className="rounded-none border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-700">
            {loadError}
          </div>
        ) : null}

        <section className="overflow-hidden rounded-none border border-slate-200 bg-white">
          <div className="flex items-center gap-3 bg-blue-600 px-6 py-4">
            <Server size={20} className="text-white" />
            <h2 className="text-lg font-semibold text-white">{content.hardware.hpc.title}</h2>
          </div>
          <div className="grid grid-cols-1 divide-slate-100 lg:grid-cols-2 lg:divide-x lg:divide-y-0">
            {content.hardware.hpc.systems.map((system, idx) => (
              <div key={idx} className="border-b border-slate-100 p-5 last:border-b-0 lg:border-b-0">
                <h3 className="mb-3 flex items-center gap-2 font-semibold text-slate-800">
                  <Monitor size={18} className="text-blue-500" />
                  {system.name}
                </h3>
                <div className="space-y-2">
                  {system.specs.map((spec, specIdx) => (
                    <div key={specIdx} className="flex gap-2">
                      <span className="min-w-[60px] text-xs text-slate-500">{spec.label}:</span>
                      <span className="text-sm text-slate-700">{spec.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="overflow-hidden rounded-none border border-slate-200 bg-white">
          <div className="flex items-center gap-3 bg-slate-700 px-6 py-4">
            <Layers size={20} className="text-white" />
            <h2 className="text-lg font-semibold text-white">{content.software.title}</h2>
          </div>
          <div className="grid grid-cols-1 gap-4 p-5 md:grid-cols-2 lg:grid-cols-3">
            {content.software.categories.map((category, idx) => (
              <div key={idx} className="rounded-none bg-slate-50 p-4">
                <h3 className="mb-2 text-sm font-medium text-blue-600">{category.name}</h3>
                <ul className="space-y-1">
                  {category.items.map((item, itemIdx) => (
                    <li key={itemIdx} className="flex items-start gap-1.5 text-xs text-slate-600">
                      <span className="mt-0.5 text-slate-400">-</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <section className="overflow-hidden rounded-none border border-slate-200 bg-white">
          <div className="flex items-center gap-3 bg-emerald-600 px-6 py-4">
            <BookOpen size={20} className="text-white" />
            <h2 className="text-lg font-semibold text-white">{content.userManuals.title}</h2>
          </div>
          <div className="flex flex-wrap gap-2 p-5">
            {content.userManuals.items.map((item, idx) => (
              <span
                key={idx}
                className="rounded-none border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-sm font-medium text-emerald-700"
              >
                {item}
              </span>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
