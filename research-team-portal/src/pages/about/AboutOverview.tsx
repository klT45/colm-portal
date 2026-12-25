import React, { useEffect, useMemo, useState } from 'react';
import { Users, BookOpen, Briefcase, History, ChevronRight } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { pageContentService } from '../../services/pageContentService';
import { resolveMediaUrl } from '../../services/mediaUrl';
import {
  AboutOverviewPageContentV1,
  safeParseAboutOverviewContent,
} from './aboutOverviewContent';

interface AboutOverviewProps {
  t: (key: string) => string;
  onNavigate: (key: string) => void;
}

type LanguageKey = 'cn' | 'en';

export const AboutOverview: React.FC<AboutOverviewProps> = ({ t, onNavigate }) => {
  const { language } = useLanguage();
  const [remoteContent, setRemoteContent] = useState<AboutOverviewPageContentV1 | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const activeLang: LanguageKey = language === 'en' ? 'en' : 'cn';

  useEffect(() => {
    let cancelled = false;

    const loadContent = async () => {
      try {
        const raw = await pageContentService.getPublishedContent('about-overview');
        const parsed = safeParseAboutOverviewContent(raw);
        if (!parsed) {
          throw new Error(language === 'cn' ? 'about-overview 内容解析失败。' : 'Failed to parse about-overview content.');
        }
        if (!cancelled) {
          setRemoteContent(parsed);
          setLoadError('');
        }
      } catch (error: any) {
        if (!cancelled) {
          setRemoteContent(null);
          setLoadError(String(error?.message || (language === 'cn' ? 'about-overview 内容加载失败。' : 'Failed to load about-overview content.')));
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

  const intro = useMemo(() => remoteContent?.intro?.[activeLang] || { paragraphs: [] }, [activeLang, remoteContent]);
  const visual = useMemo(
    () => remoteContent?.visual?.[activeLang] || { imageUrl: '', alt: '' },
    [activeLang, remoteContent]
  );

  const sections = [
    { key: 'history', icon: History, titleKey: 'about.tab.history', descKey: 'about.overview.historyDesc' },
    { key: 'team', icon: Users, titleKey: 'about.tab.team', descKey: 'about.overview.teamDesc' },
    { key: 'research', icon: BookOpen, titleKey: 'about.tab.research', descKey: 'about.overview.researchDesc' },
    { key: 'careers', icon: Briefcase, titleKey: 'about.tab.careers', descKey: 'about.overview.careersDesc' },
  ];

  return (
    <div>
      {isLoading ? (
        <div className="mb-6 rounded-none border border-slate-200 bg-slate-50 px-5 py-4 text-sm text-slate-600">
          {activeLang === 'cn' ? '正在加载概览内容...' : 'Loading overview content...'}
        </div>
      ) : loadError ? (
        <div className="mb-6 rounded-none border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-700">
          {loadError}
        </div>
      ) : null}

      <div className="mb-7 flex flex-col gap-6 lg:flex-row">
        <div className="flex-1 text-base leading-7 text-slate-700">
          {(intro.paragraphs || []).map((paragraph, index) => (
            <p key={`${index}-${paragraph.slice(0, 20)}`} className="mb-3">
              {paragraph}
            </p>
          ))}
        </div>

        <div className="lg:w-1/2">
          <img
            src={resolveMediaUrl(visual.imageUrl)}
            alt={visual.alt || t('about.overview.teamPhoto')}
            className="h-auto w-full rounded-none object-cover shadow-lg"
          />
        </div>
      </div>

      <div className="border-t border-slate-200 pt-6">
        <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-slate-500">
          {t('about.overview.explore')}
        </h3>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {sections.map(({ key, icon: Icon, titleKey, descKey }) => (
            <button
              key={key}
              onClick={() => onNavigate(key)}
              className="group flex items-center rounded-none border border-slate-200 bg-slate-50 p-4 text-left transition-all hover:-translate-y-1 hover:border-blue-300 hover:bg-blue-50 hover:shadow-md"
            >
              <div className="mr-4 flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-none bg-white shadow-sm transition-colors group-hover:bg-blue-100">
                <Icon className="h-5 w-5 text-blue-600" />
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <h4 className="text-base font-semibold text-slate-900 transition-colors group-hover:text-blue-600">
                    {t(titleKey)}
                  </h4>
                  <ChevronRight className="h-4 w-4 text-slate-400 transition-colors group-hover:text-blue-500" />
                </div>
                <p className="mt-1 text-sm leading-6 text-slate-500">{t(descKey)}</p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
