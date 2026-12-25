import React from 'react';
import { RoutePath } from '../../../types';
import {
  ContentListEditor,
} from './SharedEditors';
import {
  LanguageKey,
  HomeLayoutSchemaV1,
  HomePageContentV1,
  HomeHeroContent,
  HomeSectionIntro,
  HomeQuickStatContent,
  HomeSlideContent,
  HomeHighlightContent,
  HomeProductEntryContent,
  previewSectionMap,
  getLocalizedObject,
  getLocalizedArray,
  updateLocalizedArray,
} from './config';

export const HomeContentEditor: React.FC<{
  activeLang: LanguageKey;
  layout: HomeLayoutSchemaV1;
  content: HomePageContentV1;
  onLayoutChange: (next: HomeLayoutSchemaV1) => void;
  onContentChange: (next: HomePageContentV1) => void;
}> = ({ activeLang, layout, content, onLayoutChange, onContentChange }) => {
  const heroContent = getLocalizedObject<HomeHeroContent>(content.hero, activeLang);
  const highlightSection = getLocalizedObject<HomeSectionIntro>(content.highlightSection, activeLang);
  const productSection = getLocalizedObject<HomeSectionIntro>(content.productSection, activeLang);
  const quickStats = getLocalizedArray<HomeQuickStatContent>(content.quickStats, activeLang);
  const heroSlides = getLocalizedArray<HomeSlideContent>(content.heroSlides, activeLang);
  const highlightCards = getLocalizedArray<HomeHighlightContent>(content.highlightCards, activeLang);
  const productEntries = getLocalizedArray<HomeProductEntryContent>(content.productEntries, activeLang);

  return (
    <>
      <div className="rounded-none border border-slate-200 bg-slate-50 p-4">
        <h3 className="mb-3 text-base font-semibold text-slate-900">
          {activeLang === 'cn' ? '布局顺序' : 'Layout Order'}
        </h3>
        <div className="space-y-3">
          {layout.sections.map((section, index) => (
            <div
              key={`${section}-${index}`}
              className="flex items-center justify-between rounded-none border border-slate-200 bg-white px-4 py-3"
            >
              <span className="font-medium text-slate-800">{previewSectionMap[section][activeLang]}</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={index === 0}
                  onClick={() => {
                    if (index === 0) return;
                    const next = [...layout.sections];
                    [next[index - 1], next[index]] = [next[index], next[index - 1]];
                    onLayoutChange({ ...layout, sections: next });
                  }}
                  className="rounded-none border border-slate-300 px-3 py-1 text-xs text-slate-700 disabled:opacity-40"
                >
                  Up
                </button>
                <button
                  type="button"
                  disabled={index === layout.sections.length - 1}
                  onClick={() => {
                    if (index === layout.sections.length - 1) return;
                    const next = [...layout.sections];
                    [next[index + 1], next[index]] = [next[index], next[index + 1]];
                    onLayoutChange({ ...layout, sections: next });
                  }}
                  className="rounded-none border border-slate-300 px-3 py-1 text-xs text-slate-700 disabled:opacity-40"
                >
                  Down
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-none border border-slate-200 bg-slate-50 p-4">
        <h3 className="mb-3 text-base font-semibold text-slate-900">
          {activeLang === 'cn' ? '首页介绍' : 'Hero Copy'}
        </h3>
        <div className="grid gap-3">
          <input
            value={heroContent.title || ''}
            onChange={(e) =>
              onContentChange({
                ...content,
                hero: {
                  ...(content.hero || {}),
                  [activeLang]: { ...getLocalizedObject(content.hero, activeLang), title: e.target.value },
                },
              })
            }
            placeholder={activeLang === 'cn' ? '标题' : 'Title'}
            className="rounded-none border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
          />
          <textarea
            value={heroContent.description || ''}
            onChange={(e) =>
              onContentChange({
                ...content,
                hero: {
                  ...(content.hero || {}),
                  [activeLang]: { ...getLocalizedObject(content.hero, activeLang), description: e.target.value },
                },
              })
            }
            rows={4}
            placeholder={activeLang === 'cn' ? '描述' : 'Description'}
            className="rounded-none border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
          />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-none border border-slate-200 bg-slate-50 p-4">
          <h3 className="mb-3 text-base font-semibold text-slate-900">
            {activeLang === 'cn' ? '聚合区标题' : 'Highlight Section'}
          </h3>
          <div className="grid gap-3">
            <input
              value={highlightSection.eyebrow || ''}
              onChange={(e) =>
                onContentChange({
                  ...content,
                  highlightSection: {
                    ...(content.highlightSection || {}),
                    [activeLang]: {
                      ...getLocalizedObject(content.highlightSection, activeLang),
                      eyebrow: e.target.value,
                    },
                  },
                })
              }
              placeholder="Eyebrow"
              className="rounded-none border border-slate-300 bg-white px-3 py-2 text-sm"
            />
            <input
              value={highlightSection.title || ''}
              onChange={(e) =>
                onContentChange({
                  ...content,
                  highlightSection: {
                    ...(content.highlightSection || {}),
                    [activeLang]: {
                      ...getLocalizedObject(content.highlightSection, activeLang),
                      title: e.target.value,
                    },
                  },
                })
              }
              placeholder={activeLang === 'cn' ? '标题' : 'Title'}
              className="rounded-none border border-slate-300 bg-white px-3 py-2 text-sm"
            />
            <textarea
              value={highlightSection.description || ''}
              onChange={(e) =>
                onContentChange({
                  ...content,
                  highlightSection: {
                    ...(content.highlightSection || {}),
                    [activeLang]: {
                      ...getLocalizedObject(content.highlightSection, activeLang),
                      description: e.target.value,
                    },
                  },
                })
              }
              rows={3}
              placeholder={activeLang === 'cn' ? '描述' : 'Description'}
              className="rounded-none border border-slate-300 bg-white px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="rounded-none border border-slate-200 bg-slate-50 p-4">
          <h3 className="mb-3 text-base font-semibold text-slate-900">
            {activeLang === 'cn' ? '产品区标题' : 'Product Section'}
          </h3>
          <div className="grid gap-3">
            <input
              value={productSection.eyebrow || ''}
              onChange={(e) =>
                onContentChange({
                  ...content,
                  productSection: {
                    ...(content.productSection || {}),
                    [activeLang]: {
                      ...getLocalizedObject(content.productSection, activeLang),
                      eyebrow: e.target.value,
                    },
                  },
                })
              }
              placeholder="Eyebrow"
              className="rounded-none border border-slate-300 bg-white px-3 py-2 text-sm"
            />
            <input
              value={productSection.title || ''}
              onChange={(e) =>
                onContentChange({
                  ...content,
                  productSection: {
                    ...(content.productSection || {}),
                    [activeLang]: {
                      ...getLocalizedObject(content.productSection, activeLang),
                      title: e.target.value,
                    },
                  },
                })
              }
              placeholder={activeLang === 'cn' ? '标题' : 'Title'}
              className="rounded-none border border-slate-300 bg-white px-3 py-2 text-sm"
            />
            <textarea
              value={productSection.description || ''}
              onChange={(e) =>
                onContentChange({
                  ...content,
                  productSection: {
                    ...(content.productSection || {}),
                    [activeLang]: {
                      ...getLocalizedObject(content.productSection, activeLang),
                      description: e.target.value,
                    },
                  },
                })
              }
              rows={3}
              placeholder={activeLang === 'cn' ? '描述' : 'Description'}
              className="rounded-none border border-slate-300 bg-white px-3 py-2 text-sm"
            />
          </div>
        </div>
      </div>

      <ContentListEditor
        title={activeLang === 'cn' ? '快速指标' : 'Quick Stats'}
        items={quickStats}
        onChange={(items) => onContentChange(updateLocalizedArray(content, 'quickStats', activeLang, items))}
        createItem={() => ({ label: '', value: '' })}
        addLabel={activeLang === 'cn' ? '新增指标' : 'Add Stat'}
        fields={[
          { key: 'label', label: activeLang === 'cn' ? '说明' : 'Label' },
          { key: 'value', label: activeLang === 'cn' ? '值' : 'Value' },
        ]}
      />

      <ContentListEditor
        title={activeLang === 'cn' ? '轮播内容' : 'Hero Slides'}
        items={heroSlides}
        onChange={(items) => onContentChange(updateLocalizedArray(content, 'heroSlides', activeLang, items))}
        imageUploadScope="home"
        createItem={() => ({
          image: '',
          title: '',
          timeResolution: '',
          dataTime: '',
          description: '',
          tags: [],
          route: RoutePath.HOME,
        })}
        addLabel={activeLang === 'cn' ? '新增轮播项' : 'Add Slide'}
        fields={[
          { key: 'image', label: 'Image URL', type: 'image' },
          { key: 'title', label: activeLang === 'cn' ? '标题' : 'Title' },
          { key: 'timeResolution', label: activeLang === 'cn' ? '时间分辨率' : 'Time Resolution' },
          { key: 'dataTime', label: activeLang === 'cn' ? '数据时间' : 'Data Time' },
          { key: 'description', label: activeLang === 'cn' ? '描述' : 'Description', type: 'textarea' },
          { key: 'tags', label: 'Tags', type: 'tags' },
          { key: 'route', label: 'Route', type: 'route' },
        ]}
      />

      <ContentListEditor
        title={activeLang === 'cn' ? '聚合卡片' : 'Highlight Cards'}
        items={highlightCards}
        onChange={(items) => onContentChange(updateLocalizedArray(content, 'highlightCards', activeLang, items))}
        imageUploadScope="home"
        createItem={() => ({ image: '', title: '', description: '', tag: '', route: RoutePath.HOME })}
        addLabel={activeLang === 'cn' ? '新增卡片' : 'Add Card'}
        fields={[
          { key: 'image', label: 'Image URL', type: 'image' },
          { key: 'title', label: activeLang === 'cn' ? '标题' : 'Title' },
          { key: 'tag', label: 'Tag' },
          { key: 'description', label: activeLang === 'cn' ? '描述' : 'Description', type: 'textarea' },
          { key: 'route', label: 'Route', type: 'route' },
        ]}
      />

      <ContentListEditor
        title={activeLang === 'cn' ? '产品入口' : 'Product Entries'}
        items={productEntries}
        onChange={(items) => onContentChange(updateLocalizedArray(content, 'productEntries', activeLang, items))}
        imageUploadScope="home"
        createItem={() => ({ image: '', title: '', description: '', route: RoutePath.HOME })}
        addLabel={activeLang === 'cn' ? '新增入口' : 'Add Entry'}
        fields={[
          { key: 'image', label: 'Image URL', type: 'image' },
          { key: 'title', label: activeLang === 'cn' ? '标题' : 'Title' },
          { key: 'description', label: activeLang === 'cn' ? '描述' : 'Description', type: 'textarea' },
          { key: 'route', label: 'Route', type: 'route' },
        ]}
      />
    </>
  );
};
