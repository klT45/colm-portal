import React from 'react';
import { AboutOverviewPageContentV1, LanguageKey } from './config';
import { ImageUploadField, TextListEditor } from './SharedEditors';

export const AboutOverviewPageEditor: React.FC<{
  activeLang: LanguageKey;
  value: AboutOverviewPageContentV1;
  onChange: (next: AboutOverviewPageContentV1) => void;
}> = ({ activeLang, value, onChange }) => {
  const intro = value.intro?.[activeLang] || { paragraphs: [] };
  const visual = value.visual?.[activeLang] || { imageUrl: '', alt: '' };

  return (
    <div className="space-y-6">
      <section className="rounded-none border border-slate-200 bg-slate-50 p-4">
        <TextListEditor
          title={activeLang === 'cn' ? '概览导语段落' : 'Overview Paragraphs'}
          items={intro.paragraphs || []}
          onChange={(paragraphs) =>
            onChange({
              ...value,
              intro: {
                ...(value.intro || {}),
                [activeLang]: { paragraphs },
              },
            })
          }
          addLabel={activeLang === 'cn' ? '新增段落' : 'Add Paragraph'}
        />
      </section>

      <section className="rounded-none border border-slate-200 bg-slate-50 p-4">
        <h3 className="mb-4 text-base font-semibold text-slate-900">
          {activeLang === 'cn' ? '右侧展示图片' : 'Overview Visual'}
        </h3>
        <div className="grid gap-3 md:grid-cols-2">
          <ImageUploadField
            value={visual.imageUrl || ''}
            onChange={(imageUrl) =>
              onChange({
                ...value,
                visual: {
                  ...(value.visual || {}),
                  [activeLang]: { ...visual, imageUrl },
                },
              })
            }
            uploadScope="about-overview"
          />
          <input
            value={visual.alt || ''}
            onChange={(e) =>
              onChange({
                ...value,
                visual: {
                  ...(value.visual || {}),
                  [activeLang]: { ...visual, alt: e.target.value },
                },
              })
            }
            placeholder={activeLang === 'cn' ? '替代文本' : 'Alt Text'}
            className="rounded-none border border-slate-300 bg-white px-3 py-2 text-sm"
          />
        </div>
      </section>
    </div>
  );
};
