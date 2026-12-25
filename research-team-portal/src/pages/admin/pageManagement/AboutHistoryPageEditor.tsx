import React from 'react';
import { AboutHistoryPageContentV1, LanguageKey, getLocalizedArray } from './config';
import { ContentListEditor } from './SharedEditors';

export const AboutHistoryPageEditor: React.FC<{
  activeLang: LanguageKey;
  value: AboutHistoryPageContentV1;
  onChange: (next: AboutHistoryPageContentV1) => void;
}> = ({ activeLang, value, onChange }) => {
  const timeline = getLocalizedArray<NonNullable<AboutHistoryPageContentV1['timeline']>['en'][number]>(
    value.timeline,
    activeLang
  );

  return (
    <div className="space-y-6">
      <section className="rounded-none border border-slate-200 bg-slate-50 p-4">
        <ContentListEditor
          title={activeLang === 'cn' ? '时间线节点' : 'Timeline Items'}
          items={timeline}
          onChange={(items) =>
            onChange({
              ...value,
              timeline: {
                ...(value.timeline || {}),
                [activeLang]: items,
              },
            })
          }
          imageUploadScope="about-history"
          createItem={() => ({ label: '', imageUrl: '', alt: '', caption: '' })}
          fields={[
            { key: 'label', label: activeLang === 'cn' ? '年份标签' : 'Label' },
            { key: 'imageUrl', label: activeLang === 'cn' ? '图片路径' : 'Image URL', type: 'image' },
            { key: 'alt', label: activeLang === 'cn' ? '替代文本' : 'Alt Text' },
            { key: 'caption', label: activeLang === 'cn' ? '说明文字' : 'Caption', type: 'textarea' },
          ]}
          addLabel={activeLang === 'cn' ? '新增节点' : 'Add Timeline Item'}
        />
      </section>
    </div>
  );
};
