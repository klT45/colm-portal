import React, { useEffect, useMemo, useState } from 'react';
import { AlertCircle, CheckCircle, Globe, Layout, Save } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { pageContentService } from '../../services/pageContentService';
import { pageService } from '../../services/pageService';
import {
  AboutCareersPageContentV1,
  AboutHistoryPageContentV1,
  AboutOverviewPageContentV1,
  defaultAboutCareersContent,
  defaultAboutHistoryContent,
  defaultAboutOverviewContent,
  defaultHomeContent,
  defaultHomeLayout,
  defaultInfrastructureContent,
  defaultResearchContent,
  defaultTrainingContent,
  getLocalizedArray,
  getLocalizedObject,
  HomeHeroContent,
  HomeLayoutSchemaV1,
  HomePageContentV1,
  HomeQuickStatContent,
  HomeSectionIntro,
  InfrastructurePageContentV1,
  isNotFoundMessage,
  LanguageKey,
  ManagedPageKey,
  pageMeta,
  previewSectionMap,
  ResearchPageContentV1,
  safeParseAboutCareersContent,
  safeParseAboutHistoryContent,
  safeParseAboutOverviewContent,
  safeParseHomeContent,
  safeParseInfrastructureContent,
  safeParseLayoutSchema,
  safeParseResearchContent,
  safeParseTrainingContent,
  serializePageContent,
  TrainingPageContentV1,
} from './pageManagement/config';
import { AboutCareersPageEditor } from './pageManagement/AboutCareersPageEditor';
import { AboutHistoryPageEditor } from './pageManagement/AboutHistoryPageEditor';
import { AboutOverviewPageEditor } from './pageManagement/AboutOverviewPageEditor';
import { HomeContentEditor } from './pageManagement/HomeContentEditor';
import { HomePreviewModal } from './pageManagement/HomePreviewModal';
import { InfrastructurePageEditor } from './pageManagement/InfrastructurePageEditor';
import { PageStatusPanel } from './pageManagement/PageStatusPanel';
import { ResearchPageEditor } from './pageManagement/ResearchPageEditor';
import { TrainingPageEditor } from './pageManagement/TrainingPageEditor';
import {
  adminHeaderActionsClass,
  adminPageShellClass,
  adminPrimaryButtonClass,
  adminSecondaryButtonClass,
  adminSegmentButton,
  adminSegmentClass,
} from './adminUi';

export const AdminPageManagement: React.FC = () => {
  const { language } = useLanguage();
  const activeLanguage: LanguageKey = language === 'en' ? 'en' : 'cn';

  const [selectedPage, setSelectedPage] = useState<ManagedPageKey>('home');
  const [editingLanguage, setEditingLanguage] = useState<LanguageKey>(activeLanguage);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [showPreview, setShowPreview] = useState(false);

  const [homeDraftLayout, setHomeDraftLayout] = useState<HomeLayoutSchemaV1>(defaultHomeLayout);
  const [homePublishedLayout, setHomePublishedLayout] = useState<HomeLayoutSchemaV1 | null>(null);
  const [homeDraftContent, setHomeDraftContent] = useState<HomePageContentV1>(defaultHomeContent);
  const [homePublishedContent, setHomePublishedContent] = useState<HomePageContentV1 | null>(null);

  const [researchDraftContent, setResearchDraftContent] = useState<ResearchPageContentV1>(defaultResearchContent);
  const [researchPublishedContent, setResearchPublishedContent] = useState<ResearchPageContentV1 | null>(null);

  const [aboutOverviewDraftContent, setAboutOverviewDraftContent] =
    useState<AboutOverviewPageContentV1>(defaultAboutOverviewContent);
  const [aboutOverviewPublishedContent, setAboutOverviewPublishedContent] =
    useState<AboutOverviewPageContentV1 | null>(null);

  const [aboutHistoryDraftContent, setAboutHistoryDraftContent] =
    useState<AboutHistoryPageContentV1>(defaultAboutHistoryContent);
  const [aboutHistoryPublishedContent, setAboutHistoryPublishedContent] =
    useState<AboutHistoryPageContentV1 | null>(null);

  const [aboutCareersDraftContent, setAboutCareersDraftContent] =
    useState<AboutCareersPageContentV1>(defaultAboutCareersContent);
  const [aboutCareersPublishedContent, setAboutCareersPublishedContent] =
    useState<AboutCareersPageContentV1 | null>(null);

  const [infrastructureDraftContent, setInfrastructureDraftContent] =
    useState<InfrastructurePageContentV1>(defaultInfrastructureContent);
  const [infrastructurePublishedContent, setInfrastructurePublishedContent] =
    useState<InfrastructurePageContentV1 | null>(null);

  const [trainingDraftContent, setTrainingDraftContent] = useState<TrainingPageContentV1>(defaultTrainingContent);
  const [trainingPublishedContent, setTrainingPublishedContent] = useState<TrainingPageContentV1 | null>(null);

  useEffect(() => {
    setEditingLanguage(activeLanguage);
  }, [activeLanguage]);

  useEffect(() => {
    const loadPage = async () => {
      setIsLoading(true);
      setError('');
      setMessage('');

      try {
        if (selectedPage === 'home') {
          const [layoutResponse, contentResponse] = await Promise.all([
            pageService.getAdminLayout('home').catch((err) => (isNotFoundMessage(err) ? null : Promise.reject(err))),
            pageContentService.getAdminContent('home').catch((err) =>
              isNotFoundMessage(err) ? null : Promise.reject(err)
            ),
          ]);

          setHomeDraftLayout(
            safeParseLayoutSchema(layoutResponse?.draftSchemaJson) ||
              safeParseLayoutSchema(layoutResponse?.publishedSchemaJson) ||
              defaultHomeLayout
          );
          setHomePublishedLayout(safeParseLayoutSchema(layoutResponse?.publishedSchemaJson));
          setHomeDraftContent(
            safeParseHomeContent(contentResponse?.draftContentJson) ||
              safeParseHomeContent(contentResponse?.publishedContentJson) ||
              defaultHomeContent
          );
          setHomePublishedContent(safeParseHomeContent(contentResponse?.publishedContentJson));
          return;
        }

        const contentResponse = await pageContentService
          .getAdminContent(selectedPage)
          .catch((err) => (isNotFoundMessage(err) ? null : Promise.reject(err)));

        if (selectedPage === 'about-research') {
          setResearchDraftContent(
            safeParseResearchContent(contentResponse?.draftContentJson) ||
              safeParseResearchContent(contentResponse?.publishedContentJson) ||
              defaultResearchContent
          );
          setResearchPublishedContent(safeParseResearchContent(contentResponse?.publishedContentJson));
          return;
        }

        if (selectedPage === 'about-overview') {
          setAboutOverviewDraftContent(
            safeParseAboutOverviewContent(contentResponse?.draftContentJson) ||
              safeParseAboutOverviewContent(contentResponse?.publishedContentJson) ||
              defaultAboutOverviewContent
          );
          setAboutOverviewPublishedContent(
            contentResponse?.publishedContentJson
              ? safeParseAboutOverviewContent(contentResponse.publishedContentJson)
              : null
          );
          return;
        }

        if (selectedPage === 'about-history') {
          setAboutHistoryDraftContent(
            safeParseAboutHistoryContent(contentResponse?.draftContentJson) ||
              safeParseAboutHistoryContent(contentResponse?.publishedContentJson) ||
              defaultAboutHistoryContent
          );
          setAboutHistoryPublishedContent(
            contentResponse?.publishedContentJson
              ? safeParseAboutHistoryContent(contentResponse.publishedContentJson)
              : null
          );
          return;
        }

        if (selectedPage === 'about-careers') {
          setAboutCareersDraftContent(
            safeParseAboutCareersContent(contentResponse?.draftContentJson) ||
              safeParseAboutCareersContent(contentResponse?.publishedContentJson) ||
              defaultAboutCareersContent
          );
          setAboutCareersPublishedContent(
            contentResponse?.publishedContentJson
              ? safeParseAboutCareersContent(contentResponse.publishedContentJson)
              : null
          );
          return;
        }

        if (selectedPage === 'infrastructure') {
          setInfrastructureDraftContent(
            safeParseInfrastructureContent(contentResponse?.draftContentJson) ||
              safeParseInfrastructureContent(contentResponse?.publishedContentJson) ||
              defaultInfrastructureContent
          );
          setInfrastructurePublishedContent(safeParseInfrastructureContent(contentResponse?.publishedContentJson));
          return;
        }

        setTrainingDraftContent(
          safeParseTrainingContent(contentResponse?.draftContentJson) ||
            safeParseTrainingContent(contentResponse?.publishedContentJson) ||
            defaultTrainingContent
        );
        setTrainingPublishedContent(
          contentResponse?.publishedContentJson
            ? safeParseTrainingContent(contentResponse.publishedContentJson)
            : null
        );
      } catch (err: any) {
        setError(String(err?.message || (editingLanguage === 'cn' ? '加载页面管理数据失败。' : 'Failed to load page management data.')));
      } finally {
        setIsLoading(false);
      }
    };

    loadPage();
  }, [editingLanguage, selectedPage]);

  const saveDraft = async () => {
    setIsLoading(true);
    setError('');
    setMessage('');

    try {
      if (selectedPage === 'home') {
        await Promise.all([
          pageService.saveDraft('home', JSON.stringify(homeDraftLayout)),
          pageContentService.saveDraft('home', serializePageContent(homeDraftContent)),
        ]);
      } else if (selectedPage === 'about-research') {
        await pageContentService.saveDraft('about-research', serializePageContent(researchDraftContent));
      } else if (selectedPage === 'about-overview') {
        await pageContentService.saveDraft('about-overview', serializePageContent(aboutOverviewDraftContent));
      } else if (selectedPage === 'about-history') {
        await pageContentService.saveDraft('about-history', serializePageContent(aboutHistoryDraftContent));
      } else if (selectedPage === 'about-careers') {
        await pageContentService.saveDraft('about-careers', serializePageContent(aboutCareersDraftContent));
      } else if (selectedPage === 'infrastructure') {
        await pageContentService.saveDraft('infrastructure', serializePageContent(infrastructureDraftContent));
      } else {
        await pageContentService.saveDraft('training', serializePageContent(trainingDraftContent));
      }

      setMessage(editingLanguage === 'cn' ? '草稿已保存。' : 'Draft saved.');
    } catch (err: any) {
      setError(String(err?.message || (editingLanguage === 'cn' ? '保存草稿失败。' : 'Failed to save draft.')));
    } finally {
      setIsLoading(false);
    }
  };

  const publishDraft = async () => {
    setIsLoading(true);
    setError('');
    setMessage('');

    try {
      if (selectedPage === 'home') {
        await Promise.all([
          pageService.saveDraft('home', JSON.stringify(homeDraftLayout)),
          pageContentService.saveDraft('home', serializePageContent(homeDraftContent)),
        ]);

        const [layoutResponse, contentResponse] = await Promise.all([
          pageService.publish('home'),
          pageContentService.publish('home'),
        ]);

        setHomePublishedLayout(safeParseLayoutSchema(layoutResponse?.publishedSchemaJson) || homeDraftLayout);
        setHomePublishedContent(safeParseHomeContent(contentResponse?.publishedContentJson) || homeDraftContent);
      } else if (selectedPage === 'about-research') {
        await pageContentService.saveDraft('about-research', serializePageContent(researchDraftContent));
        const result = await pageContentService.publish('about-research');
        setResearchPublishedContent(safeParseResearchContent(result?.publishedContentJson) || researchDraftContent);
      } else if (selectedPage === 'about-overview') {
        await pageContentService.saveDraft('about-overview', serializePageContent(aboutOverviewDraftContent));
        const result = await pageContentService.publish('about-overview');
        setAboutOverviewPublishedContent(
          safeParseAboutOverviewContent(result?.publishedContentJson) || aboutOverviewDraftContent
        );
      } else if (selectedPage === 'about-history') {
        await pageContentService.saveDraft('about-history', serializePageContent(aboutHistoryDraftContent));
        const result = await pageContentService.publish('about-history');
        setAboutHistoryPublishedContent(
          safeParseAboutHistoryContent(result?.publishedContentJson) || aboutHistoryDraftContent
        );
      } else if (selectedPage === 'about-careers') {
        await pageContentService.saveDraft('about-careers', serializePageContent(aboutCareersDraftContent));
        const result = await pageContentService.publish('about-careers');
        setAboutCareersPublishedContent(
          safeParseAboutCareersContent(result?.publishedContentJson) || aboutCareersDraftContent
        );
      } else if (selectedPage === 'infrastructure') {
        await pageContentService.saveDraft('infrastructure', serializePageContent(infrastructureDraftContent));
        const result = await pageContentService.publish('infrastructure');
        setInfrastructurePublishedContent(
          safeParseInfrastructureContent(result?.publishedContentJson) || infrastructureDraftContent
        );
      } else {
        await pageContentService.saveDraft('training', serializePageContent(trainingDraftContent));
        const result = await pageContentService.publish('training');
        setTrainingPublishedContent(safeParseTrainingContent(result?.publishedContentJson) || trainingDraftContent);
      }

      setMessage(editingLanguage === 'cn' ? '内容已发布。' : 'Content published.');
    } catch (err: any) {
      setError(String(err?.message || (editingLanguage === 'cn' ? '发布失败。' : 'Failed to publish.')));
    } finally {
      setIsLoading(false);
    }
  };

  const restorePublished = () => {
    if (selectedPage === 'home') {
      if (homePublishedLayout) setHomeDraftLayout(homePublishedLayout);
      if (homePublishedContent) setHomeDraftContent(homePublishedContent);
    } else if (selectedPage === 'about-research') {
      if (!researchPublishedContent) return;
      setResearchDraftContent(researchPublishedContent);
    } else if (selectedPage === 'about-overview') {
      if (!aboutOverviewPublishedContent) return;
      setAboutOverviewDraftContent(aboutOverviewPublishedContent);
    } else if (selectedPage === 'about-history') {
      if (!aboutHistoryPublishedContent) return;
      setAboutHistoryDraftContent(aboutHistoryPublishedContent);
    } else if (selectedPage === 'about-careers') {
      if (!aboutCareersPublishedContent) return;
      setAboutCareersDraftContent(aboutCareersPublishedContent);
    } else if (selectedPage === 'infrastructure') {
      if (!infrastructurePublishedContent) return;
      setInfrastructureDraftContent(infrastructurePublishedContent);
    } else {
      if (!trainingPublishedContent) return;
      setTrainingDraftContent(trainingPublishedContent);
    }

    setMessage(editingLanguage === 'cn' ? '已恢复到已发布版本。' : 'Draft restored from published version.');
  };

  const heroContent = getLocalizedObject<HomeHeroContent>(homeDraftContent.hero, editingLanguage);
  const highlightSection = getLocalizedObject<HomeSectionIntro>(homeDraftContent.highlightSection, editingLanguage);
  const quickStats = getLocalizedArray<HomeQuickStatContent>(homeDraftContent.quickStats, editingLanguage);
  const sectionLabels = useMemo(
    () => homeDraftLayout.sections.map((section) => previewSectionMap[section][editingLanguage]),
    [editingLanguage, homeDraftLayout.sections]
  );

  const editorDescription =
    selectedPage === 'home'
      ? editingLanguage === 'cn'
        ? '首页使用结构化编辑器，布局与业务内容分开管理。'
        : 'Homepage uses a structured editor with layout and business content managed separately.'
      : editingLanguage === 'cn'
        ? '研究、关于我们、设施和培训页面使用结构化表单编辑，并统一写入 page_contents。'
        : 'Research, about, infrastructure, and training pages use structured forms and persist to page_contents.';

  return (
    <div className={adminPageShellClass}>
      <div className="rounded-none border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-none bg-emerald-50 text-emerald-600">
              <Layout className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">
                {editingLanguage === 'cn' ? '页面内容管理' : 'Page Content Management'}
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                {editingLanguage === 'cn'
                  ? '统一管理首页、关于我们、研究方向、计算设施与培训页面内容。'
                  : 'Manage homepage, about, research, infrastructure, and training content in one place.'}
              </p>
            </div>
          </div>

          <div className={adminHeaderActionsClass}>
            <div className={adminSegmentClass}>
              <button
                type="button"
                onClick={() => setEditingLanguage('cn')}
                className={adminSegmentButton(editingLanguage === 'cn')}
              >
                中文
              </button>
              <button
                type="button"
                onClick={() => setEditingLanguage('en')}
                className={adminSegmentButton(editingLanguage === 'en')}
              >
                English
              </button>
            </div>

            {selectedPage === 'home' && (
              <button
                type="button"
                onClick={() => setShowPreview(true)}
                className={adminSecondaryButtonClass}
              >
                {editingLanguage === 'cn' ? '预览' : 'Preview'}
              </button>
            )}

            <button
              type="button"
              onClick={saveDraft}
              disabled={isLoading}
              className={adminSecondaryButtonClass}
            >
              <Save className="h-4 w-4" />
              {editingLanguage === 'cn' ? '保存草稿' : 'Save Draft'}
            </button>
            <button
              type="button"
              onClick={publishDraft}
              disabled={isLoading}
              className={adminPrimaryButtonClass}
            >
              <Globe className="h-4 w-4" />
              {editingLanguage === 'cn' ? '发布' : 'Publish'}
            </button>
          </div>
        </div>

        <div className="mt-5 grid gap-3 md:grid-cols-4">
          {(Object.keys(pageMeta) as ManagedPageKey[]).map((pageKey) => {
            const meta = pageMeta[pageKey];
            const isActive = selectedPage === pageKey;

            return (
              <button
                key={pageKey}
                type="button"
                onClick={() => setSelectedPage(pageKey)}
                className={`rounded-none border px-4 py-4 text-left transition ${
                  isActive
                    ? 'border-emerald-300 bg-emerald-50 shadow-sm'
                    : 'border-slate-200 bg-slate-50 hover:border-slate-300 hover:bg-white'
                }`}
              >
                <div className="text-sm font-semibold text-slate-900">
                  {editingLanguage === 'cn' ? meta.labelCn : meta.labelEn}
                </div>
                <div className="mt-1 text-xs text-slate-500">
                  {editingLanguage === 'cn' ? meta.descCn : meta.descEn}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-3 rounded-none border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          <AlertCircle className="h-5 w-5" />
          <span>{error}</span>
        </div>
      )}

      {message && (
        <div className="flex items-center gap-3 rounded-none border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          <CheckCircle className="h-5 w-5" />
          <span>{message}</span>
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-[1.4fr_0.72fr]">
        <section className="space-y-6 rounded-none border border-slate-200 bg-white p-6 shadow-sm">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              {editingLanguage === 'cn' ? '编辑内容' : 'Content Editor'}
            </h2>
            <p className="mt-1 text-sm text-slate-500">{editorDescription}</p>
          </div>

          {selectedPage === 'home' ? (
            <HomeContentEditor
              activeLang={editingLanguage}
              layout={homeDraftLayout}
              content={homeDraftContent}
              onLayoutChange={setHomeDraftLayout}
              onContentChange={setHomeDraftContent}
            />
          ) : selectedPage === 'about-research' ? (
            <ResearchPageEditor
              activeLang={editingLanguage}
              value={researchDraftContent}
              onChange={setResearchDraftContent}
            />
          ) : selectedPage === 'about-overview' ? (
            <AboutOverviewPageEditor
              activeLang={editingLanguage}
              value={aboutOverviewDraftContent}
              onChange={setAboutOverviewDraftContent}
            />
          ) : selectedPage === 'about-history' ? (
            <AboutHistoryPageEditor
              activeLang={editingLanguage}
              value={aboutHistoryDraftContent}
              onChange={setAboutHistoryDraftContent}
            />
          ) : selectedPage === 'about-careers' ? (
            <AboutCareersPageEditor
              activeLang={editingLanguage}
              value={aboutCareersDraftContent}
              onChange={setAboutCareersDraftContent}
            />
          ) : selectedPage === 'infrastructure' ? (
            <InfrastructurePageEditor
              activeLang={editingLanguage}
              value={infrastructureDraftContent}
              onChange={setInfrastructureDraftContent}
            />
          ) : (
            <TrainingPageEditor
              activeLang={editingLanguage}
              value={trainingDraftContent}
              onChange={setTrainingDraftContent}
            />
          )}
        </section>

        <PageStatusPanel
          activeLang={editingLanguage}
          selectedPage={selectedPage}
          homeDraftLayout={homeDraftLayout}
          homeDraftContent={homeDraftContent}
          homePublishedLayout={homePublishedLayout}
          homePublishedContent={homePublishedContent}
          researchPublished={Boolean(researchPublishedContent)}
          aboutOverviewDraftContent={aboutOverviewDraftContent}
          aboutOverviewPublished={Boolean(aboutOverviewPublishedContent)}
          aboutHistoryDraftContent={aboutHistoryDraftContent}
          aboutHistoryPublished={Boolean(aboutHistoryPublishedContent)}
          aboutCareersDraftContent={aboutCareersDraftContent}
          aboutCareersPublished={Boolean(aboutCareersPublishedContent)}
          infrastructurePublished={Boolean(infrastructurePublishedContent)}
          trainingDraftContent={trainingDraftContent}
          trainingPublished={Boolean(trainingPublishedContent)}
          onRestore={restorePublished}
        />
      </div>

      <HomePreviewModal
        activeLang={editingLanguage}
        open={showPreview && selectedPage === 'home'}
        onClose={() => setShowPreview(false)}
        sectionLabels={sectionLabels}
        heroContent={heroContent}
        highlightSection={highlightSection}
        quickStats={quickStats}
      />
    </div>
  );
};
