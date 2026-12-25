import React, { useEffect, useMemo, useState } from 'react';
import { Mail, Phone, MapPin, ExternalLink, User } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { pageContentService } from '../../services/pageContentService';
import {
  AboutCareersPageContentV1,
  safeParseAboutCareersContent,
} from './aboutCareersContent';

interface AboutCareersProps {
  t: (key: string) => string;
}

type LanguageKey = 'cn' | 'en';

export const AboutCareers: React.FC<AboutCareersProps> = ({ t }) => {
  const { language } = useLanguage();
  const [remoteContent, setRemoteContent] = useState<AboutCareersPageContentV1 | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const activeLang: LanguageKey = language === 'en' ? 'en' : 'cn';

  useEffect(() => {
    let cancelled = false;

    const loadContent = async () => {
      try {
        const raw = await pageContentService.getPublishedContent('about-careers');
        const parsed = safeParseAboutCareersContent(raw);
        if (!parsed) {
          throw new Error(language === 'cn' ? 'about-careers 内容解析失败。' : 'Failed to parse about-careers content.');
        }
        if (!cancelled) {
          setRemoteContent(parsed);
          setLoadError('');
        }
      } catch (error: any) {
        if (!cancelled) {
          setRemoteContent(null);
          setLoadError(String(error?.message || (language === 'cn' ? 'about-careers 内容加载失败。' : 'Failed to load about-careers content.')));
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

  const intro = remoteContent?.intro?.[activeLang] || { paragraphs: [] };
  const master = remoteContent?.master?.[activeLang] || {
    requirementsTitle: '',
    requirements: [],
    recommendationTitle: '',
    recommendations: [],
  };
  const phd = remoteContent?.phd?.[activeLang] || { requirementsTitle: '', requirements: [] };
  const postdoc = remoteContent?.postdoc?.[activeLang] || {
    positionsTitle: '',
    tableHeaders: [],
    positions: [],
    researchDirectionsTitle: '',
    researchDirections: [],
    benefitsTitle: '',
    benefits: [],
  };
  const faculty = remoteContent?.faculty?.[activeLang] || { items: [] };

  return (
    <div className="max-w-5xl animate-fade-in">
      {isLoading ? (
        <div className="mb-6 rounded-none border border-slate-200 bg-slate-50 px-5 py-4 text-sm text-slate-600">
          {activeLang === 'cn' ? '正在加载招生招聘内容...' : 'Loading careers content...'}
        </div>
      ) : loadError ? (
        <div className="mb-6 rounded-none border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-700">
          {loadError}
        </div>
      ) : null}

      <h2 className="mb-2 text-2xl font-bold text-slate-900">{t('about.careers.title')}</h2>
      <p className="mb-4 text-slate-600">{t('about.careers.subtitle')}</p>

      <section className="mb-8">
        <div className="space-y-4 rounded-none border border-blue-100 bg-blue-50 p-6">
          {(intro.paragraphs || []).map((paragraph) => (
            <p key={paragraph} className="text-sm leading-relaxed text-slate-700">
              {paragraph}
            </p>
          ))}
        </div>
      </section>

      <section className="mb-8">
        <h3 className="mb-4 flex items-center text-xl font-bold text-slate-900">
          <span className="mr-3 flex h-8 w-8 items-center justify-center rounded-none bg-blue-100">
            <span className="font-bold text-blue-600">1</span>
          </span>
          {t('about.careers.masterTitle')}
        </h3>
        <div className="space-y-4 rounded-none border border-slate-200 bg-white p-6">
          <div>
            <h4 className="mb-2 font-semibold text-slate-800">{master.requirementsTitle}</h4>
            <ul className="list-inside list-disc space-y-2 text-sm text-slate-600">
              {(master.requirements || []).map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="mb-2 font-semibold text-slate-800">{master.recommendationTitle}</h4>
            <ul className="list-inside list-disc space-y-2 text-sm text-slate-600">
              {(master.recommendations || []).map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="mb-8">
        <h3 className="mb-4 flex items-center text-xl font-bold text-slate-900">
          <span className="mr-3 flex h-8 w-8 items-center justify-center rounded-none bg-blue-100">
            <span className="font-bold text-blue-600">2</span>
          </span>
          {t('about.careers.phdTitle')}
        </h3>
        <div className="space-y-4 rounded-none border border-slate-200 bg-white p-6">
          <div>
            <h4 className="mb-2 font-semibold text-slate-800">{phd.requirementsTitle}</h4>
            <ul className="list-inside list-disc space-y-2 text-sm text-slate-600">
              {(phd.requirements || []).map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="mb-8">
        <h3 className="mb-4 flex items-center text-xl font-bold text-slate-900">
          <span className="mr-3 flex h-8 w-8 items-center justify-center rounded-none bg-blue-100">
            <span className="font-bold text-blue-600">3</span>
          </span>
          {t('about.careers.postdocTitle')}
        </h3>
        <div className="space-y-4 rounded-none border border-slate-200 bg-white p-6">
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="bg-slate-50">
                  {(postdoc.tableHeaders || []).map((header) => (
                    <th key={header} className="px-4 py-2 text-left font-semibold text-slate-700">
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(postdoc.positions || []).map((position) => (
                  <tr key={position.role}>
                    <td className="px-4 py-2 text-slate-700">{position.role}</td>
                    <td className="px-4 py-2 text-slate-700">{position.age}</td>
                    <td className="px-4 py-2 text-slate-700">{position.experience}</td>
                    <td className="px-4 py-2 text-slate-700">{position.requirement}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div>
            <h4 className="mb-2 font-semibold text-slate-800">{postdoc.researchDirectionsTitle}</h4>
            <ul className="list-inside list-disc space-y-1 text-sm text-slate-600">
              {(postdoc.researchDirections || []).map((direction) => (
                <li key={direction.label}>
                  <strong>{direction.label}：</strong>
                  {direction.items.join('、')}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="mb-2 font-semibold text-slate-800">{postdoc.benefitsTitle}</h4>
            <ul className="list-inside list-disc space-y-1 text-sm text-slate-600">
              {(postdoc.benefits || []).map((benefit) => (
                <li key={benefit.label}>
                  <strong>{benefit.label}：</strong>
                  {benefit.items.join('、')}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="mb-8">
        <h3 className="mb-4 flex items-center text-xl font-bold text-slate-900">
          <User className="mr-2 h-6 w-6 text-blue-600" />
          {t('about.careers.facultyRequirements')}
        </h3>
        <div className="rounded-none border border-slate-200 bg-white p-6">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {(faculty.items || []).map((item) => (
              <div key={item.name} className="rounded-none border border-slate-100 bg-slate-50 p-4">
                <h4 className="mb-1 font-semibold text-slate-900">{item.name}</h4>
                <p className="text-sm text-slate-600">{item.requirement || '—'}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mb-8">
        <div className="rounded-none bg-gradient-to-r from-blue-600 to-blue-700 p-6 text-white">
          <h3 className="mb-4 text-lg font-bold">{t('about.careers.title')}</h3>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="flex items-center">
              <Mail className="mr-3 h-5 w-5 opacity-80" />
              <div>
                <p className="text-sm opacity-80">{t('about.careers.contactName')}</p>
                <p className="font-mono">{t('about.careers.contactEmail')}</p>
                <p className="mt-1 text-xs opacity-75">{t('about.careers.contactNote')}</p>
              </div>
            </div>
            <div className="flex items-center">
              <Phone className="mr-3 h-5 w-5 opacity-80" />
              <div>
                <p className="text-sm opacity-80"> </p>
                <p className="font-mono">{t('about.careers.contactPhone')}</p>
              </div>
            </div>
          </div>
          <div className="mt-4 flex items-center">
            <MapPin className="mr-3 h-5 w-5 flex-shrink-0 opacity-80" />
            <p className="text-sm">{t('about.careers.contactAddress')}</p>
          </div>
          <div className="mt-4 border-t border-blue-500/30 pt-4">
            <p className="text-sm opacity-90">
              {t('about.careers.viewDetails')}
              <a
                href="http://atmos.sysu.edu.cn/"
                target="_blank"
                rel="noopener noreferrer"
                className="ml-1 inline-flex items-center underline hover:opacity-80"
              >
                http://atmos.sysu.edu.cn/
                <ExternalLink className="ml-1 h-3 w-3" />
              </a>
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
