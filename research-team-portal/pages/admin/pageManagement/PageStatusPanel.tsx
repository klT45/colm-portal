import React from 'react';
import {
  AboutCareersPageContentV1,
  AboutHistoryPageContentV1,
  AboutOverviewPageContentV1,
  HomeHighlightContent,
  HomeLayoutSchemaV1,
  HomePageContentV1,
  HomeQuickStatContent,
  HomeSlideContent,
  LanguageKey,
  ManagedPageKey,
  TrainingPageContentV1,
  getLocalizedArray,
  pageMeta,
} from './config';

const getTrainingDownloadItemsCount = (
  categories: NonNullable<TrainingPageContentV1['download']>[LanguageKey]['categories'] = []
) => categories.reduce((count, category) => count + (category?.items?.length || 0), 0);

export const PageStatusPanel: React.FC<{
  activeLang: LanguageKey;
  selectedPage: ManagedPageKey;
  homeDraftLayout: HomeLayoutSchemaV1;
  homeDraftContent: HomePageContentV1;
  homePublishedLayout: HomeLayoutSchemaV1 | null;
  homePublishedContent: HomePageContentV1 | null;
  researchPublished: boolean;
  aboutOverviewDraftContent: AboutOverviewPageContentV1;
  aboutOverviewPublished: boolean;
  aboutHistoryDraftContent: AboutHistoryPageContentV1;
  aboutHistoryPublished: boolean;
  aboutCareersDraftContent: AboutCareersPageContentV1;
  aboutCareersPublished: boolean;
  infrastructurePublished: boolean;
  trainingDraftContent: TrainingPageContentV1 | null;
  trainingPublished: boolean;
  onRestore: () => void;
}> = ({
  activeLang,
  selectedPage,
  homeDraftLayout,
  homeDraftContent,
  homePublishedLayout,
  homePublishedContent,
  researchPublished,
  aboutOverviewDraftContent,
  aboutOverviewPublished,
  aboutHistoryDraftContent,
  aboutHistoryPublished,
  aboutCareersDraftContent,
  aboutCareersPublished,
  infrastructurePublished,
  trainingDraftContent,
  trainingPublished,
  onRestore,
}) => {
  const heroSlides = getLocalizedArray<HomeSlideContent>(homeDraftContent.heroSlides, activeLang);
  const highlightCards = getLocalizedArray<HomeHighlightContent>(homeDraftContent.highlightCards, activeLang);
  const quickStats = getLocalizedArray<HomeQuickStatContent>(homeDraftContent.quickStats, activeLang);
  const trainingCourses = trainingDraftContent?.intro?.[activeLang]?.courses || [];
  const trainingCategories = trainingDraftContent?.download?.[activeLang]?.categories || [];

  const overviewParagraphs = aboutOverviewDraftContent.intro?.[activeLang]?.paragraphs?.length || 0;
  const historyItems = aboutHistoryDraftContent.timeline?.[activeLang]?.length || 0;
  const careersIntroCount = aboutCareersDraftContent.intro?.[activeLang]?.paragraphs?.length || 0;
  const careersPostdocCount = aboutCareersDraftContent.postdoc?.[activeLang]?.positions?.length || 0;
  const careersFacultyCount = aboutCareersDraftContent.faculty?.[activeLang]?.items?.length || 0;

  const canRestore =
    (selectedPage === 'home' && (homePublishedLayout || homePublishedContent)) ||
    (selectedPage === 'about-research' && researchPublished) ||
    (selectedPage === 'about-overview' && aboutOverviewPublished) ||
    (selectedPage === 'about-history' && aboutHistoryPublished) ||
    (selectedPage === 'about-careers' && aboutCareersPublished) ||
    (selectedPage === 'infrastructure' && infrastructurePublished) ||
    (selectedPage === 'training' && trainingPublished);

  return (
    <aside className="rounded-none border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-lg font-semibold text-slate-900">{activeLang === 'cn' ? '状态' : 'Status'}</h2>
      <div className="mt-4 space-y-4 text-sm">
        <StatusCard
          label={activeLang === 'cn' ? '当前页面' : 'Current Page'}
          value={activeLang === 'cn' ? pageMeta[selectedPage].labelCn : pageMeta[selectedPage].labelEn}
        />

        <StatusCard
          label={activeLang === 'cn' ? '编辑语言' : 'Editing Language'}
          value={activeLang === 'cn' ? '中文' : 'English'}
        />

        {selectedPage === 'home' ? (
          <>
            <StatusCard
              label={activeLang === 'cn' ? '布局模块数' : 'Layout Sections'}
              value={String(homeDraftLayout.sections.length)}
            />
            <StatusCard
              label={activeLang === 'cn' ? '快捷指标' : 'Quick Stats'}
              value={String(quickStats.length)}
            />
            <StatusCard
              label={activeLang === 'cn' ? '轮播数量' : 'Hero Slides'}
              value={String(heroSlides.length)}
            />
            <StatusCard
              label={activeLang === 'cn' ? '聚合卡片' : 'Highlight Cards'}
              value={String(highlightCards.length)}
            />
          </>
        ) : selectedPage === 'training' ? (
          <>
            <StatusCard
              label={activeLang === 'cn' ? '课程数量' : 'Courses'}
              value={String(trainingCourses.length)}
            />
            <StatusCard
              label={activeLang === 'cn' ? '下载分类 / 文件' : 'Download Categories / Files'}
              value={`${trainingCategories.length} / ${getTrainingDownloadItemsCount(trainingCategories)}`}
            />
          </>
        ) : selectedPage === 'about-overview' ? (
          <>
            <StatusCard
              label={activeLang === 'cn' ? '导语段落' : 'Intro Paragraphs'}
              value={String(overviewParagraphs)}
            />
            <StatusCard
              label={activeLang === 'cn' ? '展示图片' : 'Showcase Image'}
              value={aboutOverviewDraftContent.visual?.[activeLang]?.imageUrl || '-'}
            />
          </>
        ) : selectedPage === 'about-history' ? (
          <StatusCard
            label={activeLang === 'cn' ? '时间线节点' : 'Timeline Items'}
            value={String(historyItems)}
          />
        ) : selectedPage === 'about-careers' ? (
          <>
            <StatusCard
              label={activeLang === 'cn' ? '导语段落' : 'Intro Paragraphs'}
              value={String(careersIntroCount)}
            />
            <StatusCard
              label={activeLang === 'cn' ? '博士后岗位' : 'Postdoc Positions'}
              value={String(careersPostdocCount)}
            />
            <StatusCard
              label={activeLang === 'cn' ? '师资条目' : 'Faculty Items'}
              value={String(careersFacultyCount)}
            />
          </>
        ) : (
          <StatusCard
            label={activeLang === 'cn' ? '编辑模式' : 'Editing Mode'}
            value={
              selectedPage === 'about-research'
                ? activeLang === 'cn'
                  ? '结构化研究内容表单'
                  : 'Structured research content form'
                : activeLang === 'cn'
                  ? '结构化设施内容表单'
                  : 'Structured infrastructure content form'
            }
          />
        )}
      </div>

      {canRestore && (
        <button
          type="button"
          onClick={onRestore}
          className="mt-6 w-full rounded-none border border-slate-300 px-4 py-2 text-sm text-slate-700 transition hover:bg-slate-50"
        >
          {activeLang === 'cn' ? '恢复已发布版本' : 'Restore Published'}
        </button>
      )}
    </aside>
  );
};

const StatusCard: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div className="rounded-none bg-slate-50 p-4">
    <div className="text-slate-500">{label}</div>
    <div className="mt-1 break-all font-medium text-slate-900">{value}</div>
  </div>
);
