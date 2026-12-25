import React, { useEffect, useMemo, useState } from 'react';
import { useLanguage } from '../../contexts/LanguageContext';
import { pageContentService } from '../../services/pageContentService';
import { resolveMediaUrl } from '../../services/mediaUrl';
import {
  AboutHistoryPageContentV1,
  safeParseAboutHistoryContent,
} from './aboutHistoryContent';

interface AboutHistoryProps {
  t: (key: string) => string;
}

type LanguageKey = 'cn' | 'en';

export const AboutHistory: React.FC<AboutHistoryProps> = () => {
  const { language } = useLanguage();
  const [remoteContent, setRemoteContent] = useState<AboutHistoryPageContentV1 | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const activeLang: LanguageKey = language === 'en' ? 'en' : 'cn';

  useEffect(() => {
    let cancelled = false;

    const loadContent = async () => {
      try {
        const raw = await pageContentService.getPublishedContent('about-history');
        const parsed = safeParseAboutHistoryContent(raw);
        if (!parsed) {
          throw new Error(language === 'cn' ? 'about-history 内容解析失败。' : 'Failed to parse about-history content.');
        }
        if (!cancelled) {
          setRemoteContent(parsed);
          setLoadError('');
        }
      } catch (error: any) {
        if (!cancelled) {
          setRemoteContent(null);
          setLoadError(String(error?.message || (language === 'cn' ? 'about-history 内容加载失败。' : 'Failed to load about-history content.')));
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    loadContent();

    return () => {
      cancelled = true;
    };
  }, []);

  const timeline = useMemo(() => remoteContent?.timeline?.[activeLang] || [], [activeLang, remoteContent]);

  return (
    <div className="max-w-4xl space-y-8 animate-fade-in">
      {isLoading ? (
        <div className="rounded-none border border-slate-200 bg-slate-50 px-5 py-4 text-sm text-slate-600">
          {activeLang === 'cn' ? '正在加载历史内容...' : 'Loading history content...'}
        </div>
      ) : loadError ? (
        <div className="rounded-none border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-700">
          {loadError}
        </div>
      ) : null}

      <div className="relative ml-3 space-y-12 border-l-2 border-slate-200 pb-8 pl-8">
        {timeline.map((item, index) => (
          <div key={`${item.label}-${index}`} className="relative">
            <span className="absolute -left-[41px] top-0 h-6 w-6 rounded-none border-4 border-white bg-blue-600 shadow-sm" />
            <h3 className="text-lg font-bold text-slate-900">{item.label}</h3>
            <div className="mt-4 overflow-hidden rounded-none border border-slate-200 bg-slate-50">
              <img
                src={resolveMediaUrl(item.imageUrl)}
                alt={item.alt || item.label}
                className="h-auto w-full object-contain"
                loading="lazy"
              />
            </div>
            {item.caption && <p className="mt-3 text-sm leading-6 text-slate-600">{item.caption}</p>}
          </div>
        ))}
      </div>
    </div>
  );
};
