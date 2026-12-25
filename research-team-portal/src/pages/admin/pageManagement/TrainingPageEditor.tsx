import React from 'react';
import {
  LanguageKey,
  TrainingDownloadCategory,
  TrainingIntroSection,
  TrainingPageContentV1,
  getLocalizedObject,
} from './config';

const colorOptions = ['blue', 'emerald', 'purple', 'amber', 'slate'];
const iconOptions = ['book-open', 'graduation-cap', 'users', 'file-text', 'monitor', 'database'];

export const TrainingPageEditor: React.FC<{
  activeLang: LanguageKey;
  value: TrainingPageContentV1;
  onChange: (next: TrainingPageContentV1) => void;
}> = ({ activeLang, value, onChange }) => {
  const intro = getLocalizedObject<TrainingIntroSection>(value.intro, activeLang);
  const download = getLocalizedObject<NonNullable<TrainingPageContentV1['download']>['en']>(value.download, activeLang);

  const updateIntro = (nextIntro: TrainingIntroSection) => {
    onChange({
      ...value,
      intro: {
        ...(value.intro || {}),
        [activeLang]: nextIntro,
      },
    });
  };

  const updateDownload = (nextDownload: NonNullable<TrainingPageContentV1['download']>['en']) => {
    onChange({
      ...value,
      download: {
        ...(value.download || {}),
        [activeLang]: nextDownload,
      },
    });
  };

  return (
    <div className="space-y-6">
      <section className="rounded-none border border-slate-200 bg-slate-50 p-4">
        <h3 className="mb-4 text-base font-semibold text-slate-900">
          {activeLang === 'cn' ? '培训简介 / 课程卡片' : 'Intro / Course Cards'}
        </h3>
        <div className="space-y-4">
          {(intro.courses || []).map((course, index) => (
            <div key={`${course.id || 'course'}-${index}`} className="rounded-none border border-slate-200 bg-white p-4">
              <div className="mb-3 flex items-center justify-between">
                <div className="text-sm font-medium text-slate-800">
                  {activeLang === 'cn' ? `课程 ${index + 1}` : `Course ${index + 1}`}
                </div>
                <button
                  type="button"
                  onClick={() => updateIntro({ ...intro, courses: (intro.courses || []).filter((_, i) => i !== index) })}
                  className="rounded-none border border-rose-200 px-3 py-1 text-xs text-rose-600 hover:bg-rose-50"
                >
                  {activeLang === 'cn' ? '删除' : 'Delete'}
                </button>
              </div>
              <div className="grid gap-3 md:grid-cols-2">
                <input
                  value={course.id || ''}
                  onChange={(e) => {
                    const nextCourses = [...(intro.courses || [])];
                    nextCourses[index] = { ...course, id: e.target.value };
                    updateIntro({ ...intro, courses: nextCourses });
                  }}
                  placeholder={activeLang === 'cn' ? 'ID' : 'ID'}
                  className="rounded-none border border-slate-300 bg-white px-3 py-2 text-sm"
                />
                <input
                  value={course.title || ''}
                  onChange={(e) => {
                    const nextCourses = [...(intro.courses || [])];
                    nextCourses[index] = { ...course, title: e.target.value };
                    updateIntro({ ...intro, courses: nextCourses });
                  }}
                  placeholder={activeLang === 'cn' ? '标题' : 'Title'}
                  className="rounded-none border border-slate-300 bg-white px-3 py-2 text-sm"
                />
                <input
                  value={course.duration || ''}
                  onChange={(e) => {
                    const nextCourses = [...(intro.courses || [])];
                    nextCourses[index] = { ...course, duration: e.target.value };
                    updateIntro({ ...intro, courses: nextCourses });
                  }}
                  placeholder={activeLang === 'cn' ? '时长' : 'Duration'}
                  className="rounded-none border border-slate-300 bg-white px-3 py-2 text-sm"
                />
                <input
                  value={course.level || ''}
                  onChange={(e) => {
                    const nextCourses = [...(intro.courses || [])];
                    nextCourses[index] = { ...course, level: e.target.value };
                    updateIntro({ ...intro, courses: nextCourses });
                  }}
                  placeholder={activeLang === 'cn' ? '级别' : 'Level'}
                  className="rounded-none border border-slate-300 bg-white px-3 py-2 text-sm"
                />
                <select
                  value={course.iconKey || 'book-open'}
                  onChange={(e) => {
                    const nextCourses = [...(intro.courses || [])];
                    nextCourses[index] = { ...course, iconKey: e.target.value };
                    updateIntro({ ...intro, courses: nextCourses });
                  }}
                  className="rounded-none border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  {iconOptions.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
                <select
                  value={course.color || 'blue'}
                  onChange={(e) => {
                    const nextCourses = [...(intro.courses || [])];
                    nextCourses[index] = { ...course, color: e.target.value };
                    updateIntro({ ...intro, courses: nextCourses });
                  }}
                  className="rounded-none border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  {colorOptions.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
                <textarea
                  value={course.description || ''}
                  onChange={(e) => {
                    const nextCourses = [...(intro.courses || [])];
                    nextCourses[index] = { ...course, description: e.target.value };
                    updateIntro({ ...intro, courses: nextCourses });
                  }}
                  rows={3}
                  placeholder={activeLang === 'cn' ? '课程说明' : 'Description'}
                  className="rounded-none border border-slate-300 bg-white px-3 py-2 text-sm md:col-span-2"
                />
              </div>
            </div>
          ))}
          <button
            type="button"
            onClick={() =>
              updateIntro({
                ...intro,
                courses: [
                  ...(intro.courses || []),
                  { id: '', title: '', description: '', duration: '', level: '', iconKey: 'book-open', color: 'blue' },
                ],
              })
            }
            className="rounded-none border border-slate-300 px-3 py-2 text-sm text-slate-700 hover:bg-slate-100"
          >
            {activeLang === 'cn' ? '新增课程' : 'Add Course'}
          </button>
        </div>
      </section>

      <section className="rounded-none border border-slate-200 bg-slate-50 p-4">
        <h3 className="mb-4 text-base font-semibold text-slate-900">
          {activeLang === 'cn' ? '亮点卡片' : 'Feature Cards'}
        </h3>
        <div className="space-y-4">
          {(intro.featureCards || []).map((card, index) => (
            <div key={`${card.title || 'feature'}-${index}`} className="rounded-none border border-slate-200 bg-white p-4">
              <div className="grid gap-3 md:grid-cols-2">
                <input
                  value={card.title || ''}
                  onChange={(e) => {
                    const nextCards = [...(intro.featureCards || [])];
                    nextCards[index] = { ...card, title: e.target.value };
                    updateIntro({ ...intro, featureCards: nextCards });
                  }}
                  placeholder={activeLang === 'cn' ? '标题' : 'Title'}
                  className="rounded-none border border-slate-300 bg-white px-3 py-2 text-sm"
                />
                <div className="flex gap-3">
                  <select
                    value={card.iconKey || 'book-open'}
                    onChange={(e) => {
                      const nextCards = [...(intro.featureCards || [])];
                      nextCards[index] = { ...card, iconKey: e.target.value };
                      updateIntro({ ...intro, featureCards: nextCards });
                    }}
                    className="flex-1 rounded-none border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
                    {iconOptions.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                  <select
                    value={card.color || 'blue'}
                    onChange={(e) => {
                      const nextCards = [...(intro.featureCards || [])];
                      nextCards[index] = { ...card, color: e.target.value };
                      updateIntro({ ...intro, featureCards: nextCards });
                    }}
                    className="flex-1 rounded-none border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
                    {colorOptions.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </div>
                <textarea
                  value={card.description || ''}
                  onChange={(e) => {
                    const nextCards = [...(intro.featureCards || [])];
                    nextCards[index] = { ...card, description: e.target.value };
                    updateIntro({ ...intro, featureCards: nextCards });
                  }}
                  rows={3}
                  placeholder={activeLang === 'cn' ? '说明' : 'Description'}
                  className="rounded-none border border-slate-300 bg-white px-3 py-2 text-sm md:col-span-2"
                />
              </div>
              <button
                type="button"
                onClick={() =>
                  updateIntro({ ...intro, featureCards: (intro.featureCards || []).filter((_, i) => i !== index) })
                }
                className="mt-3 rounded-none border border-rose-200 px-3 py-1 text-xs text-rose-600 hover:bg-rose-50"
              >
                {activeLang === 'cn' ? '删除卡片' : 'Delete Card'}
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() =>
              updateIntro({
                ...intro,
                featureCards: [
                  ...(intro.featureCards || []),
                  { title: '', description: '', iconKey: 'book-open', color: 'blue' },
                ],
              })
            }
            className="rounded-none border border-slate-300 px-3 py-2 text-sm text-slate-700 hover:bg-slate-100"
          >
            {activeLang === 'cn' ? '新增亮点卡片' : 'Add Feature Card'}
          </button>
        </div>
      </section>

      <section className="rounded-none border border-slate-200 bg-slate-50 p-4">
        <h3 className="mb-4 text-base font-semibold text-slate-900">
          {activeLang === 'cn' ? '下载资源' : 'Downloads'}
        </h3>
        <div className="space-y-4">
          {(download.categories || []).map((category, categoryIndex) => (
            <TrainingDownloadCategoryEditor
              key={`${category.id || 'category'}-${categoryIndex}`}
              activeLang={activeLang}
              category={category}
              onChange={(nextCategory) => {
                const nextCategories = [...(download.categories || [])];
                nextCategories[categoryIndex] = nextCategory;
                updateDownload({ ...download, categories: nextCategories });
              }}
              onDelete={() =>
                updateDownload({
                  ...download,
                  categories: (download.categories || []).filter((_, index) => index !== categoryIndex),
                })
              }
            />
          ))}
          <button
            type="button"
            onClick={() =>
              updateDownload({
                ...download,
                categories: [
                  ...(download.categories || []),
                  { id: '', title: '', iconKey: 'file-text', color: 'blue', items: [{ name: '', size: '', format: '' }] },
                ],
              })
            }
            className="rounded-none border border-slate-300 px-3 py-2 text-sm text-slate-700 hover:bg-slate-100"
          >
            {activeLang === 'cn' ? '新增分类' : 'Add Category'}
          </button>

          <div className="grid gap-3 md:grid-cols-2">
            <input
              value={download.note?.title || ''}
              onChange={(e) => updateDownload({ ...download, note: { ...(download.note || {}), title: e.target.value } })}
              placeholder={activeLang === 'cn' ? '说明标题' : 'Note title'}
              className="rounded-none border border-slate-300 bg-white px-3 py-2 text-sm"
            />
            <textarea
              value={download.note?.description || ''}
              onChange={(e) =>
                updateDownload({ ...download, note: { ...(download.note || {}), description: e.target.value } })
              }
              rows={3}
              placeholder={activeLang === 'cn' ? '说明内容' : 'Note description'}
              className="rounded-none border border-slate-300 bg-white px-3 py-2 text-sm md:col-span-2"
            />
          </div>
        </div>
      </section>
    </div>
  );
};

const TrainingDownloadCategoryEditor: React.FC<{
  activeLang: LanguageKey;
  category: TrainingDownloadCategory;
  onChange: (next: TrainingDownloadCategory) => void;
  onDelete: () => void;
}> = ({ activeLang, category, onChange, onDelete }) => (
  <div className="rounded-none border border-slate-200 bg-white p-4">
    <div className="mb-3 flex items-center justify-between">
      <div className="text-sm font-medium text-slate-800">{activeLang === 'cn' ? '下载分类' : 'Download Category'}</div>
      <button
        type="button"
        onClick={onDelete}
        className="rounded-none border border-rose-200 px-3 py-1 text-xs text-rose-600 hover:bg-rose-50"
      >
        {activeLang === 'cn' ? '删除分类' : 'Delete Category'}
      </button>
    </div>
    <div className="grid gap-3 md:grid-cols-2">
      <input
        value={category.id || ''}
        onChange={(e) => onChange({ ...category, id: e.target.value })}
        placeholder="ID"
        className="rounded-none border border-slate-300 bg-white px-3 py-2 text-sm"
      />
      <input
        value={category.title || ''}
        onChange={(e) => onChange({ ...category, title: e.target.value })}
        placeholder={activeLang === 'cn' ? '标题' : 'Title'}
        className="rounded-none border border-slate-300 bg-white px-3 py-2 text-sm"
      />
      <select
        value={category.iconKey || 'file-text'}
        onChange={(e) => onChange({ ...category, iconKey: e.target.value })}
        className="rounded-none border border-slate-300 bg-white px-3 py-2 text-sm"
      >
        {iconOptions.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
      <select
        value={category.color || 'blue'}
        onChange={(e) => onChange({ ...category, color: e.target.value })}
        className="rounded-none border border-slate-300 bg-white px-3 py-2 text-sm"
      >
        {colorOptions.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </div>

    <div className="mt-4 space-y-3">
      {(category.items || []).map((item, itemIndex) => (
        <div key={`${item.name || 'item'}-${itemIndex}`} className="grid gap-3 md:grid-cols-[1.4fr_0.8fr_0.8fr_auto]">
          <input
            value={item.name || ''}
            onChange={(e) => {
              const nextItems = [...(category.items || [])];
              nextItems[itemIndex] = { ...item, name: e.target.value };
              onChange({ ...category, items: nextItems });
            }}
            placeholder={activeLang === 'cn' ? '文件名称' : 'Name'}
            className="rounded-none border border-slate-300 bg-white px-3 py-2 text-sm"
          />
          <input
            value={item.size || ''}
            onChange={(e) => {
              const nextItems = [...(category.items || [])];
              nextItems[itemIndex] = { ...item, size: e.target.value };
              onChange({ ...category, items: nextItems });
            }}
            placeholder={activeLang === 'cn' ? '大小' : 'Size'}
            className="rounded-none border border-slate-300 bg-white px-3 py-2 text-sm"
          />
          <input
            value={item.format || ''}
            onChange={(e) => {
              const nextItems = [...(category.items || [])];
              nextItems[itemIndex] = { ...item, format: e.target.value };
              onChange({ ...category, items: nextItems });
            }}
            placeholder={activeLang === 'cn' ? '格式' : 'Format'}
            className="rounded-none border border-slate-300 bg-white px-3 py-2 text-sm"
          />
          <button
            type="button"
            onClick={() => onChange({ ...category, items: (category.items || []).filter((_, i) => i !== itemIndex) })}
            className="rounded-none border border-rose-200 px-3 py-2 text-xs text-rose-600 hover:bg-rose-50"
          >
            {activeLang === 'cn' ? '删' : 'Del'}
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={() => onChange({ ...category, items: [...(category.items || []), { name: '', size: '', format: '' }] })}
        className="rounded-none border border-slate-300 px-3 py-2 text-sm text-slate-700 hover:bg-slate-100"
      >
        {activeLang === 'cn' ? '新增文件' : 'Add File'}
      </button>
    </div>
  </div>
);
