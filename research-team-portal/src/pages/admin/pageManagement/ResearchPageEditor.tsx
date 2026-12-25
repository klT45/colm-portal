import React from 'react';
import {
  LanguageKey,
  ResearchPageContentV1,
  getLocalizedObject,
} from './config';
import { TextListEditor } from './SharedEditors';

type ResearchSections = NonNullable<ResearchPageContentV1['sections']>['en'];

export const ResearchPageEditor: React.FC<{
  activeLang: LanguageKey;
  value: ResearchPageContentV1;
  onChange: (next: ResearchPageContentV1) => void;
}> = ({ activeLang, value, onChange }) => {
  const sections = getLocalizedObject<ResearchSections>(value.sections, activeLang);
  const updateSections = (nextSections: ResearchSections) => {
    onChange({
      ...value,
      sections: {
        ...(value.sections || {}),
        [activeLang]: nextSections,
      },
    });
  };

  return (
    <div className="space-y-6">
      <div className="rounded-none border border-slate-200 bg-slate-50 p-4">
        <h3 className="mb-3 text-base font-semibold text-slate-900">
          {activeLang === 'cn' ? '页面简介' : 'Introduction'}
        </h3>
        <textarea
          value={value.intro?.[activeLang] || ''}
          onChange={(e) =>
            onChange({
              ...value,
              intro: {
                ...(value.intro || {}),
                [activeLang]: e.target.value,
              },
            })
          }
          rows={5}
          className="w-full rounded-none border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
        />
      </div>

      <div className="rounded-none border border-slate-200 bg-slate-50 p-4">
        <h3 className="mb-3 text-base font-semibold text-slate-900">
          {activeLang === 'cn' ? '陆面模式开发' : 'Land Model Development'}
        </h3>
        <div className="grid gap-3">
          <input
            value={sections?.landModel?.title || ''}
            onChange={(e) =>
              updateSections({
                ...sections,
                landModel: { ...sections.landModel, title: e.target.value },
              })
            }
            placeholder={activeLang === 'cn' ? '一级标题' : 'Title'}
            className="rounded-none border border-slate-300 bg-white px-3 py-2 text-sm"
          />
          <input
            value={sections?.landModel?.subtitle || ''}
            onChange={(e) =>
              updateSections({
                ...sections,
                landModel: { ...sections.landModel, subtitle: e.target.value },
              })
            }
            placeholder={activeLang === 'cn' ? '二级标题' : 'Subtitle'}
            className="rounded-none border border-slate-300 bg-white px-3 py-2 text-sm"
          />
          <textarea
            value={sections?.landModel?.focusText || ''}
            onChange={(e) =>
              updateSections({
                ...sections,
                landModel: { ...sections.landModel, focusText: e.target.value },
              })
            }
            rows={3}
            placeholder={activeLang === 'cn' ? '说明文字' : 'Focus text'}
            className="rounded-none border border-slate-300 bg-white px-3 py-2 text-sm"
          />
          <TextListEditor
            title={activeLang === 'cn' ? '组成模块' : 'Components'}
            items={sections?.landModel?.components || []}
            onChange={(items) =>
              updateSections({
                ...sections,
                landModel: { ...sections.landModel, components: items },
              })
            }
            addLabel={activeLang === 'cn' ? '新增模块' : 'Add Component'}
          />
          <textarea
            value={sections?.landModel?.phenologyText || ''}
            onChange={(e) =>
              updateSections({
                ...sections,
                landModel: { ...sections.landModel, phenologyText: e.target.value },
              })
            }
            rows={4}
            placeholder={activeLang === 'cn' ? '补充说明' : 'Phenology text'}
            className="rounded-none border border-slate-300 bg-white px-3 py-2 text-sm"
          />
        </div>
      </div>

      <div className="rounded-none border border-slate-200 bg-slate-50 p-4">
        <h3 className="mb-3 text-base font-semibold text-slate-900">
          {activeLang === 'cn' ? '陆地过程研究' : 'Land Process Research'}
        </h3>
        <div className="grid gap-3">
          <input
            value={sections?.landProcess?.subtitle || ''}
            onChange={(e) =>
              updateSections({
                ...sections,
                landProcess: { ...sections.landProcess, subtitle: e.target.value },
              })
            }
            placeholder={activeLang === 'cn' ? '二级标题' : 'Subtitle'}
            className="rounded-none border border-slate-300 bg-white px-3 py-2 text-sm"
          />
          <textarea
            value={sections?.landProcess?.content || ''}
            onChange={(e) =>
              updateSections({
                ...sections,
                landProcess: { ...sections.landProcess, content: e.target.value },
              })
            }
            rows={4}
            placeholder={activeLang === 'cn' ? '内容' : 'Content'}
            className="rounded-none border border-slate-300 bg-white px-3 py-2 text-sm"
          />
        </div>
      </div>

      <div className="rounded-none border border-slate-200 bg-slate-50 p-4">
        <h3 className="mb-3 text-base font-semibold text-slate-900">
          {activeLang === 'cn' ? '陆地-大气耦合' : 'Land-Atmosphere Coupling'}
        </h3>
        <div className="grid gap-3">
          <input
            value={sections?.coupling?.title || ''}
            onChange={(e) =>
              updateSections({
                ...sections,
                coupling: { ...sections.coupling, title: e.target.value },
              })
            }
            placeholder={activeLang === 'cn' ? '一级标题' : 'Title'}
            className="rounded-none border border-slate-300 bg-white px-3 py-2 text-sm"
          />
          <textarea
            value={sections?.coupling?.content || ''}
            onChange={(e) =>
              updateSections({
                ...sections,
                coupling: { ...sections.coupling, content: e.target.value },
              })
            }
            rows={3}
            placeholder={activeLang === 'cn' ? '说明文字' : 'Content'}
            className="rounded-none border border-slate-300 bg-white px-3 py-2 text-sm"
          />
          <TextListEditor
            title={activeLang === 'cn' ? '耦合模型列表' : 'Coupled Models'}
            items={sections?.coupling?.models || []}
            onChange={(items) =>
              updateSections({
                ...sections,
                coupling: { ...sections.coupling, models: items },
              })
            }
            addLabel={activeLang === 'cn' ? '新增模型' : 'Add Model'}
          />
        </div>
      </div>

      <div className="rounded-none border border-slate-200 bg-slate-50 p-4">
        <h3 className="mb-3 text-base font-semibold text-slate-900">
          {activeLang === 'cn' ? '陆地数据开发' : 'Land Data Development'}
        </h3>
        <div className="grid gap-3">
          <input
            value={sections?.landData?.title || ''}
            onChange={(e) =>
              updateSections({
                ...sections,
                landData: { ...sections.landData, title: e.target.value },
              })
            }
            placeholder={activeLang === 'cn' ? '一级标题' : 'Title'}
            className="rounded-none border border-slate-300 bg-white px-3 py-2 text-sm"
          />
          <textarea
            value={sections?.landData?.content || ''}
            onChange={(e) =>
              updateSections({
                ...sections,
                landData: { ...sections.landData, content: e.target.value },
              })
            }
            rows={3}
            placeholder={activeLang === 'cn' ? '说明文字' : 'Content'}
            className="rounded-none border border-slate-300 bg-white px-3 py-2 text-sm"
          />
          <TextListEditor
            title={activeLang === 'cn' ? '数据集列表' : 'Datasets'}
            items={sections?.landData?.datasets || []}
            onChange={(items) =>
              updateSections({
                ...sections,
                landData: { ...sections.landData, datasets: items },
              })
            }
            addLabel={activeLang === 'cn' ? '新增数据集' : 'Add Dataset'}
          />
        </div>
      </div>
    </div>
  );
};
