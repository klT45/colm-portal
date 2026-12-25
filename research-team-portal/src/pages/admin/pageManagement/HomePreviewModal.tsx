import React from 'react';
import {
  HomeHeroContent,
  HomeQuickStatContent,
  HomeSectionIntro,
  LanguageKey,
} from './config';

interface HomePreviewModalProps {
  activeLang: LanguageKey;
  open: boolean;
  onClose: () => void;
  sectionLabels: string[];
  heroContent: HomeHeroContent;
  highlightSection: HomeSectionIntro;
  quickStats: HomeQuickStatContent[];
}

export const HomePreviewModal: React.FC<HomePreviewModalProps> = ({
  activeLang,
  open,
  onClose,
  sectionLabels,
  heroContent,
  highlightSection,
  quickStats,
}) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="max-h-[90vh] w-full max-w-5xl overflow-auto rounded-none bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-6 py-4">
          <div>
            <h3 className="text-lg font-semibold text-slate-900">
              {activeLang === 'cn' ? '首页预览' : 'Homepage Preview'}
            </h3>
            <p className="text-sm text-slate-500">
              {activeLang === 'cn' ? '预览当前首页草稿。' : 'Preview the current homepage draft.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-none px-3 py-2 text-sm text-slate-600 transition hover:bg-slate-100"
          >
            {activeLang === 'cn' ? '关闭' : 'Close'}
          </button>
        </div>

        <div className="space-y-8 bg-slate-100 p-6">
          <section className="rounded-none bg-slate-900 px-6 py-10 text-white">
            <div className="mb-4 inline-flex rounded-none border border-white/15 bg-white/10 px-3 py-1 text-xs uppercase tracking-[0.18em] text-slate-200">
              {sectionLabels.join(' / ')}
            </div>
            <h1 className="text-3xl font-bold leading-tight">{heroContent.title || 'No title yet'}</h1>
            <p className="mt-4 max-w-3xl text-sm leading-7 text-slate-300">
              {heroContent.description || 'No description yet.'}
            </p>
          </section>

          <section className="rounded-none bg-white p-6 shadow-sm">
            <div className="mb-2 text-sm font-semibold uppercase tracking-[0.14em] text-slate-400">
              {highlightSection.eyebrow || 'Highlights'}
            </div>
            <div className="text-lg font-semibold text-slate-900">{highlightSection.title}</div>
            <p className="mt-2 text-sm leading-6 text-slate-600">{highlightSection.description}</p>
          </section>

          <section className="grid gap-4 md:grid-cols-3">
            {quickStats.map((item, index) => (
              <div key={index} className="rounded-none border border-slate-200 bg-white p-4 shadow-sm">
                <div className="text-sm font-semibold text-slate-900">{item.value}</div>
                <div className="mt-1 text-sm text-slate-500">{item.label}</div>
              </div>
            ))}
          </section>
        </div>
      </div>
    </div>
  );
};
