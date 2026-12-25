import React, { useEffect, useMemo, useState } from 'react';
import { pageContentService } from '../../services/pageContentService';
import { Target, Leaf, Globe, Database, ChevronRight } from 'lucide-react';

interface AboutResearchProps {
  language: 'en' | 'cn';
}

type ResearchSectionShape = {
  landModel: {
    title: string;
    subtitle: string;
    focusText: string;
    components: string[];
    phenologyText: string;
  };
  landProcess: {
    subtitle: string;
    content: string;
  };
  coupling: {
    title: string;
    content: string;
    models: string[];
  };
  landData: {
    title: string;
    content: string;
    datasets: string[];
  };
};

type ResearchPageContentV1 = {
  version: 1;
  intro?: {
    en?: string;
    cn?: string;
  };
  sections?: {
    en?: ResearchSectionShape;
    cn?: ResearchSectionShape;
  };
};

const safeParseResearchContent = (raw: string | null | undefined): ResearchPageContentV1 | null => {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    if ((parsed as any).version !== 1) return null;
    return parsed as ResearchPageContentV1;
  } catch {
    return null;
  }
};

export const AboutResearch: React.FC<AboutResearchProps> = ({ language }) => {
  const [publishedContent, setPublishedContent] = useState<ResearchPageContentV1 | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    pageContentService
      .getPublishedContent('about-research')
      .then((content) => {
        const parsed = safeParseResearchContent(content);
        if (!parsed) {
          throw new Error(language === 'cn' ? 'about-research 内容解析失败。' : 'Failed to parse about-research content.');
        }
        setPublishedContent(parsed);
      })
      .catch((error: any) => {
        setPublishedContent(null);
        setLoadError(String(error?.message || (language === 'cn' ? 'about-research 内容加载失败。' : 'Failed to load about-research content.')));
      })
      .finally(() => setIsLoading(false));
  }, [language]);

  const content = useMemo(() => {
    const sections = publishedContent?.sections?.[language];
    return {
      intro: publishedContent?.intro?.[language] || '',
      sections: {
        landModel: {
          title: sections?.landModel?.title || '',
          subtitle: sections?.landModel?.subtitle || '',
          focusText: sections?.landModel?.focusText || '',
          components: sections?.landModel?.components || [],
          phenologyText: sections?.landModel?.phenologyText || '',
        },
        landProcess: {
          subtitle: sections?.landProcess?.subtitle || '',
          content: sections?.landProcess?.content || '',
        },
        coupling: {
          title: sections?.coupling?.title || '',
          content: sections?.coupling?.content || '',
          models: sections?.coupling?.models || [],
        },
        landData: {
          title: sections?.landData?.title || '',
          content: sections?.landData?.content || '',
          datasets: sections?.landData?.datasets || [],
        },
      },
    };
  }, [language, publishedContent]);

  return (
    <div className="animate-fade-in space-y-10">
      {isLoading ? (
        <div className="rounded-none border border-slate-200 bg-slate-50 px-5 py-4 text-sm text-slate-600">
          {language === 'cn' ? '正在加载研究内容...' : 'Loading research content...'}
        </div>
      ) : loadError ? (
        <div className="rounded-none border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-700">
          {loadError}
        </div>
      ) : null}

      {/* Introduction */}
      <div className="bg-gradient-to-r from-blue-50 to-slate-50 rounded-none p-6 md:p-8 border border-blue-100">
        <p className="text-slate-700 leading-relaxed text-lg">{content.intro}</p>
      </div>

      {/* Land Model Development */}
      <section>
        <div className="flex items-center gap-3 mb-4">
          <div className="h-10 w-10 bg-emerald-100 text-emerald-700 rounded-none flex items-center justify-center">
            <Leaf size={20} />
          </div>
          <h2 className="text-2xl font-bold text-slate-900">{content.sections.landModel.title}</h2>
        </div>

        {/* Sub-section 1 */}
        <div className="ml-0 md:ml-13 mb-8">
          <h3 className="text-lg font-semibold text-slate-800 mb-3">{content.sections.landModel.subtitle}</h3>
          <p className="text-slate-600 mb-3">{content.sections.landModel.focusText}</p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 mb-4">
            {content.sections.landModel.components.map((item, idx) => (
              <div key={idx} className="flex items-start gap-2 text-slate-700 bg-white p-2 rounded-none border border-slate-100">
                <ChevronRight size={16} className="text-emerald-500 mt-0.5 flex-shrink-0" />
                <span className="text-sm">{item}</span>
              </div>
            ))}
          </div>
          <p className="text-slate-600 leading-relaxed bg-slate-50 p-4 rounded-none border border-slate-100">
            {content.sections.landModel.phenologyText}
          </p>
        </div>

        {/* Sub-section 2 */}
        <div className="ml-0 md:ml-13">
          <h3 className="text-lg font-semibold text-slate-800 mb-3">{content.sections.landProcess.subtitle}</h3>
          <p className="text-slate-600 leading-relaxed">{content.sections.landProcess.content}</p>
        </div>
      </section>

      {/* Land-Atmosphere Coupling */}
      <section>
        <div className="flex items-center gap-3 mb-4">
          <div className="h-10 w-10 bg-sky-100 text-sky-700 rounded-none flex items-center justify-center">
            <Globe size={20} />
          </div>
          <h2 className="text-2xl font-bold text-slate-900">{content.sections.coupling.title}</h2>
        </div>

        <p className="text-slate-600 mb-4">{content.sections.coupling.content}</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {content.sections.coupling.models.map((model, idx) => (
            <div key={idx} className="flex items-start gap-2 text-slate-700 bg-white p-3 rounded-none border border-slate-200 hover:border-sky-300 transition-colors">
              <span className="bg-sky-100 text-sky-700 text-xs font-medium px-2 py-0.5 rounded-none flex-shrink-0 mt-0.5">
                {model.split(' - ')[0]}
              </span>
              <span className="text-sm">
                {model.includes(' - ') ? model.split(' - ')[1] : model}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Land Data Development */}
      <section>
        <div className="flex items-center gap-3 mb-4">
          <div className="h-10 w-10 bg-amber-100 text-amber-700 rounded-none flex items-center justify-center">
            <Database size={20} />
          </div>
          <h2 className="text-2xl font-bold text-slate-900">{content.sections.landData.title}</h2>
        </div>

        <p className="text-slate-600 mb-4">{content.sections.landData.content}</p>
        <div className="space-y-2">
          {content.sections.landData.datasets.map((dataset, idx) => (
            <div key={idx} className="flex items-start gap-3 text-slate-700 bg-white p-3 rounded-none border border-slate-200 hover:border-amber-300 transition-colors">
              <div className="bg-amber-100 text-amber-700 text-xs font-bold w-6 h-6 rounded-none flex items-center justify-center flex-shrink-0">
                {idx + 1}
              </div>
              <span className="text-sm leading-relaxed">{dataset}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
