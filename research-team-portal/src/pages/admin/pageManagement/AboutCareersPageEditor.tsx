import React from 'react';
import {
  AboutCareersPageContentV1,
  LanguageKey,
  getLocalizedObject,
} from './config';
import { TextListEditor } from './SharedEditors';

type IntroSection = NonNullable<AboutCareersPageContentV1['intro']>['en'];
type MasterSection = NonNullable<AboutCareersPageContentV1['master']>['en'];
type PhdSection = NonNullable<AboutCareersPageContentV1['phd']>['en'];
type PostdocSection = NonNullable<AboutCareersPageContentV1['postdoc']>['en'];
type FacultySection = NonNullable<AboutCareersPageContentV1['faculty']>['en'];

export const AboutCareersPageEditor: React.FC<{
  activeLang: LanguageKey;
  value: AboutCareersPageContentV1;
  onChange: (next: AboutCareersPageContentV1) => void;
}> = ({ activeLang, value, onChange }) => {
  const intro = getLocalizedObject<IntroSection>(value.intro, activeLang);
  const master = getLocalizedObject<MasterSection>(value.master, activeLang);
  const phd = getLocalizedObject<PhdSection>(value.phd, activeLang);
  const postdoc = getLocalizedObject<PostdocSection>(value.postdoc, activeLang);
  const faculty = getLocalizedObject<FacultySection>(value.faculty, activeLang);

  const updateSection = <
    K extends 'intro' | 'master' | 'phd' | 'postdoc' | 'faculty',
    T extends NonNullable<AboutCareersPageContentV1[K]>['en'],
  >(
    key: K,
    nextValue: T
  ) => {
    onChange({
      ...value,
      [key]: {
        ...(value[key] || {}),
        [activeLang]: nextValue,
      },
    });
  };

  return (
    <div className="space-y-6">
      <section className="rounded-none border border-slate-200 bg-slate-50 p-4">
        <h3 className="mb-4 text-base font-semibold text-slate-900">
          {activeLang === 'cn' ? '页面导语' : 'Page Introduction'}
        </h3>
        <TextListEditor
          title={activeLang === 'cn' ? '段落' : 'Paragraphs'}
          items={intro.paragraphs || []}
          onChange={(paragraphs) => updateSection('intro', { ...intro, paragraphs })}
          addLabel={activeLang === 'cn' ? '新增段落' : 'Add Paragraph'}
        />
      </section>

      <section className="rounded-none border border-slate-200 bg-slate-50 p-4">
        <h3 className="mb-4 text-base font-semibold text-slate-900">
          {activeLang === 'cn' ? '硕士招生' : 'Master Admissions'}
        </h3>
        <div className="space-y-4">
          <input
            value={master.requirementsTitle || ''}
            onChange={(e) => updateSection('master', { ...master, requirementsTitle: e.target.value })}
            placeholder={activeLang === 'cn' ? '条件标题' : 'Requirements title'}
            className="w-full rounded-none border border-slate-300 bg-white px-3 py-2 text-sm"
          />
          <TextListEditor
            title={activeLang === 'cn' ? '报名条件' : 'Requirements'}
            items={master.requirements || []}
            onChange={(requirements) => updateSection('master', { ...master, requirements })}
            addLabel={activeLang === 'cn' ? '新增条件' : 'Add Requirement'}
          />
          <input
            value={master.recommendationTitle || ''}
            onChange={(e) => updateSection('master', { ...master, recommendationTitle: e.target.value })}
            placeholder={activeLang === 'cn' ? '推免标题' : 'Recommendation title'}
            className="w-full rounded-none border border-slate-300 bg-white px-3 py-2 text-sm"
          />
          <TextListEditor
            title={activeLang === 'cn' ? '推免要求' : 'Recommendation Requirements'}
            items={master.recommendations || []}
            onChange={(recommendations) => updateSection('master', { ...master, recommendations })}
            addLabel={activeLang === 'cn' ? '新增要求' : 'Add Requirement'}
          />
        </div>
      </section>

      <section className="rounded-none border border-slate-200 bg-slate-50 p-4">
        <h3 className="mb-4 text-base font-semibold text-slate-900">
          {activeLang === 'cn' ? '博士招生' : 'PhD Admissions'}
        </h3>
        <div className="space-y-4">
          <input
            value={phd.requirementsTitle || ''}
            onChange={(e) => updateSection('phd', { ...phd, requirementsTitle: e.target.value })}
            placeholder={activeLang === 'cn' ? '条件标题' : 'Requirements title'}
            className="w-full rounded-none border border-slate-300 bg-white px-3 py-2 text-sm"
          />
          <TextListEditor
            title={activeLang === 'cn' ? '报名条件' : 'Requirements'}
            items={phd.requirements || []}
            onChange={(requirements) => updateSection('phd', { ...phd, requirements })}
            addLabel={activeLang === 'cn' ? '新增条件' : 'Add Requirement'}
          />
        </div>
      </section>

      <section className="rounded-none border border-slate-200 bg-slate-50 p-4">
        <h3 className="mb-4 text-base font-semibold text-slate-900">
          {activeLang === 'cn' ? '博士后与科研岗位' : 'Postdoc and Research Roles'}
        </h3>
        <div className="space-y-5">
          <input
            value={postdoc.positionsTitle || ''}
            onChange={(e) => updateSection('postdoc', { ...postdoc, positionsTitle: e.target.value })}
            placeholder={activeLang === 'cn' ? '岗位标题' : 'Positions title'}
            className="w-full rounded-none border border-slate-300 bg-white px-3 py-2 text-sm"
          />

          <TextListEditor
            title={activeLang === 'cn' ? '表头' : 'Table Headers'}
            items={postdoc.tableHeaders || []}
            onChange={(tableHeaders) => updateSection('postdoc', { ...postdoc, tableHeaders })}
            addLabel={activeLang === 'cn' ? '新增表头' : 'Add Header'}
          />

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-semibold text-slate-900">
                {activeLang === 'cn' ? '岗位列表' : 'Positions'}
              </h4>
              <button
                type="button"
                onClick={() =>
                  updateSection('postdoc', {
                    ...postdoc,
                    positions: [
                      ...(postdoc.positions || []),
                      { role: '', age: '', experience: '', requirement: '' },
                    ],
                  })
                }
                className="rounded-none border border-slate-300 px-3 py-2 text-sm text-slate-700 hover:bg-slate-100"
              >
                {activeLang === 'cn' ? '新增岗位' : 'Add Position'}
              </button>
            </div>
            {(postdoc.positions || []).map((position, index) => (
              <div key={`${position.role || 'position'}-${index}`} className="rounded-none border border-slate-200 bg-white p-4">
                <div className="grid gap-3 md:grid-cols-2">
                  <input
                    value={position.role || ''}
                    onChange={(e) => {
                      const positions = [...(postdoc.positions || [])];
                      positions[index] = { ...position, role: e.target.value };
                      updateSection('postdoc', { ...postdoc, positions });
                    }}
                    placeholder={activeLang === 'cn' ? '岗位名称' : 'Role'}
                    className="rounded-none border border-slate-300 bg-white px-3 py-2 text-sm"
                  />
                  <input
                    value={position.age || ''}
                    onChange={(e) => {
                      const positions = [...(postdoc.positions || [])];
                      positions[index] = { ...position, age: e.target.value };
                      updateSection('postdoc', { ...postdoc, positions });
                    }}
                    placeholder={activeLang === 'cn' ? '年龄要求' : 'Age'}
                    className="rounded-none border border-slate-300 bg-white px-3 py-2 text-sm"
                  />
                  <input
                    value={position.experience || ''}
                    onChange={(e) => {
                      const positions = [...(postdoc.positions || [])];
                      positions[index] = { ...position, experience: e.target.value };
                      updateSection('postdoc', { ...postdoc, positions });
                    }}
                    placeholder={activeLang === 'cn' ? '经历要求' : 'Experience'}
                    className="rounded-none border border-slate-300 bg-white px-3 py-2 text-sm"
                  />
                  <textarea
                    value={position.requirement || ''}
                    onChange={(e) => {
                      const positions = [...(postdoc.positions || [])];
                      positions[index] = { ...position, requirement: e.target.value };
                      updateSection('postdoc', { ...postdoc, positions });
                    }}
                    rows={3}
                    placeholder={activeLang === 'cn' ? '成果 / 能力要求' : 'Requirement'}
                    className="rounded-none border border-slate-300 bg-white px-3 py-2 text-sm md:col-span-2"
                  />
                </div>
                <button
                  type="button"
                  onClick={() =>
                    updateSection('postdoc', {
                      ...postdoc,
                      positions: (postdoc.positions || []).filter((_, itemIndex) => itemIndex !== index),
                    })
                  }
                  className="mt-3 rounded-none border border-rose-200 px-3 py-1 text-xs text-rose-600 hover:bg-rose-50"
                >
                  {activeLang === 'cn' ? '删除岗位' : 'Delete Position'}
                </button>
              </div>
            ))}
          </div>

          <input
            value={postdoc.researchDirectionsTitle || ''}
            onChange={(e) => updateSection('postdoc', { ...postdoc, researchDirectionsTitle: e.target.value })}
            placeholder={activeLang === 'cn' ? '研究方向标题' : 'Research directions title'}
            className="w-full rounded-none border border-slate-300 bg-white px-3 py-2 text-sm"
          />
          <LabeledListGroupEditor
            activeLang={activeLang}
            title={activeLang === 'cn' ? '研究方向分组' : 'Research Direction Groups'}
            items={postdoc.researchDirections || []}
            onChange={(researchDirections) => updateSection('postdoc', { ...postdoc, researchDirections })}
          />

          <input
            value={postdoc.benefitsTitle || ''}
            onChange={(e) => updateSection('postdoc', { ...postdoc, benefitsTitle: e.target.value })}
            placeholder={activeLang === 'cn' ? '福利标题' : 'Benefits title'}
            className="w-full rounded-none border border-slate-300 bg-white px-3 py-2 text-sm"
          />
          <LabeledListGroupEditor
            activeLang={activeLang}
            title={activeLang === 'cn' ? '福利分组' : 'Benefit Groups'}
            items={postdoc.benefits || []}
            onChange={(benefits) => updateSection('postdoc', { ...postdoc, benefits })}
          />
        </div>
      </section>

      <section className="rounded-none border border-slate-200 bg-slate-50 p-4">
        <h3 className="mb-4 text-base font-semibold text-slate-900">
          {activeLang === 'cn' ? '导师与师资招募' : 'Faculty Recruitment'}
        </h3>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-semibold text-slate-900">{activeLang === 'cn' ? '教师条目' : 'Faculty Items'}</h4>
            <button
              type="button"
              onClick={() =>
                updateSection('faculty', {
                  ...faculty,
                  items: [...(faculty.items || []), { name: '', requirement: '' }],
                })
              }
              className="rounded-none border border-slate-300 px-3 py-2 text-sm text-slate-700 hover:bg-slate-100"
            >
              {activeLang === 'cn' ? '新增教师' : 'Add Faculty'}
            </button>
          </div>
          {(faculty.items || []).map((item, index) => (
            <div key={`${item.name || 'faculty'}-${index}`} className="rounded-none border border-slate-200 bg-white p-4">
              <div className="grid gap-3 md:grid-cols-[0.8fr_1.6fr]">
                <input
                  value={item.name || ''}
                  onChange={(e) => {
                    const items = [...(faculty.items || [])];
                    items[index] = { ...item, name: e.target.value };
                    updateSection('faculty', { ...faculty, items });
                  }}
                  placeholder={activeLang === 'cn' ? '姓名' : 'Name'}
                  className="rounded-none border border-slate-300 bg-white px-3 py-2 text-sm"
                />
                <textarea
                  value={item.requirement || ''}
                  onChange={(e) => {
                    const items = [...(faculty.items || [])];
                    items[index] = { ...item, requirement: e.target.value };
                    updateSection('faculty', { ...faculty, items });
                  }}
                  rows={3}
                  placeholder={activeLang === 'cn' ? '招募说明' : 'Requirement'}
                  className="rounded-none border border-slate-300 bg-white px-3 py-2 text-sm"
                />
              </div>
              <button
                type="button"
                onClick={() =>
                  updateSection('faculty', {
                    ...faculty,
                    items: (faculty.items || []).filter((_, itemIndex) => itemIndex !== index),
                  })
                }
                className="mt-3 rounded-none border border-rose-200 px-3 py-1 text-xs text-rose-600 hover:bg-rose-50"
              >
                {activeLang === 'cn' ? '删除教师' : 'Delete Faculty'}
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

const LabeledListGroupEditor: React.FC<{
  activeLang: LanguageKey;
  title: string;
  items: Array<{ label: string; items: string[] }>;
  onChange: (items: Array<{ label: string; items: string[] }>) => void;
}> = ({ activeLang, title, items, onChange }) => (
  <div className="space-y-4">
    <div className="flex items-center justify-between">
      <h4 className="text-sm font-semibold text-slate-900">{title}</h4>
      <button
        type="button"
        onClick={() => onChange([...(items || []), { label: '', items: [] }])}
        className="rounded-none border border-slate-300 px-3 py-2 text-sm text-slate-700 hover:bg-slate-100"
      >
        {activeLang === 'cn' ? '新增分组' : 'Add Group'}
      </button>
    </div>
    {(items || []).map((group, index) => (
      <div key={`${group.label || 'group'}-${index}`} className="rounded-none border border-slate-200 bg-white p-4">
        <input
          value={group.label || ''}
          onChange={(e) => {
            const nextItems = [...items];
            nextItems[index] = { ...group, label: e.target.value };
            onChange(nextItems);
          }}
          placeholder={activeLang === 'cn' ? '分组标题' : 'Group label'}
          className="mb-3 w-full rounded-none border border-slate-300 bg-white px-3 py-2 text-sm"
        />
        <TextListEditor
          title={activeLang === 'cn' ? '条目' : 'Items'}
          items={group.items || []}
          onChange={(nextGroupItems) => {
            const nextItems = [...items];
            nextItems[index] = { ...group, items: nextGroupItems };
            onChange(nextItems);
          }}
          addLabel={activeLang === 'cn' ? '新增条目' : 'Add Item'}
        />
        <button
          type="button"
          onClick={() => onChange(items.filter((_, itemIndex) => itemIndex !== index))}
          className="mt-3 rounded-none border border-rose-200 px-3 py-1 text-xs text-rose-600 hover:bg-rose-50"
        >
          {activeLang === 'cn' ? '删除分组' : 'Delete Group'}
        </button>
      </div>
    ))}
  </div>
);
