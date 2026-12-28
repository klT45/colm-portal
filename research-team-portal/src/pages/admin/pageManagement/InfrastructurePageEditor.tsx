import React, { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { apiService } from '../../../services/apiService';
import type { DocDto, ManualItem } from '../../../types/documents';
import {
  InfrastructurePageContentV1,
  LanguageKey,
  getLocalizedObject,
} from './config';
import { TextListEditor } from './SharedEditors';

type HardwareSection = NonNullable<InfrastructurePageContentV1['hardware']>['en'];
type SoftwareSection = NonNullable<InfrastructurePageContentV1['software']>['en'];
type UserManualSection = NonNullable<InfrastructurePageContentV1['userManuals']>['en'];

export const InfrastructurePageEditor: React.FC<{
  activeLang: LanguageKey;
  value: InfrastructurePageContentV1;
  onChange: (next: InfrastructurePageContentV1) => void;
}> = ({ activeLang, value, onChange }) => {
  const hardware = getLocalizedObject<HardwareSection>(value.hardware, activeLang);
  const software = getLocalizedObject<SoftwareSection>(value.software, activeLang);
  const userManuals = getLocalizedObject<UserManualSection>(value.userManuals, activeLang);

  const manuals = userManuals?.items ?? [];
  const [docs, setDocs] = useState<DocDto[]>([]);
  const [docsFailed, setDocsFailed] = useState(false);

  useEffect(() => {
    apiService.getDocs().then(setDocs).catch(() => setDocsFailed(true));
  }, []);

  const updateHardware = (nextHardware: HardwareSection) => {
    onChange({
      ...value,
      hardware: {
        ...(value.hardware || {}),
        [activeLang]: nextHardware,
      },
    });
  };

  const updateSoftware = (nextSoftware: SoftwareSection) => {
    onChange({
      ...value,
      software: {
        ...(value.software || {}),
        [activeLang]: nextSoftware,
      },
    });
  };

  const updateUserManuals = (nextUserManuals: UserManualSection) => {
    onChange({
      ...value,
      userManuals: {
        ...(value.userManuals || {}),
        [activeLang]: nextUserManuals,
      },
    });
  };

  const changeManual = (index: number, next: ManualItem) => {
    updateUserManuals({ ...userManuals, items: manuals.map((item, i) => i === index ? next : item) });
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
          rows={4}
          className="w-full rounded-none border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
        />
      </div>

      <div className="rounded-none border border-slate-200 bg-slate-50 p-4">
        <h3 className="mb-3 text-base font-semibold text-slate-900">
          {activeLang === 'cn' ? '硬件设施' : 'Hardware'}
        </h3>
        <div className="grid gap-4">
          <input
            value={hardware?.title || ''}
            onChange={(e) => updateHardware({ ...hardware, title: e.target.value })}
            placeholder={activeLang === 'cn' ? '模块标题' : 'Section title'}
            className="rounded-none border border-slate-300 bg-white px-3 py-2 text-sm"
          />
          <input
            value={hardware?.hpc?.title || ''}
            onChange={(e) =>
              updateHardware({
                ...hardware,
                hpc: { ...hardware.hpc, title: e.target.value },
              })
            }
            placeholder={activeLang === 'cn' ? '高性能计算标题' : 'HPC title'}
            className="rounded-none border border-slate-300 bg-white px-3 py-2 text-sm"
          />

          <div className="space-y-4">
            {(hardware?.hpc?.systems || []).map((system, systemIndex) => (
              <div key={`${system.name}-${systemIndex}`} className="rounded-none border border-slate-200 bg-white p-4">
                <div className="mb-3 flex items-center justify-between">
                  <div className="text-sm font-medium text-slate-800">
                    {activeLang === 'cn' ? '系统' : 'System'} #{systemIndex + 1}
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      updateHardware({
                        ...hardware,
                        hpc: {
                          ...hardware.hpc,
                          systems: (hardware.hpc?.systems || []).filter((_, index) => index !== systemIndex),
                        },
                      })
                    }
                    className="rounded-none border border-rose-200 px-3 py-1 text-xs text-rose-600 hover:bg-rose-50"
                  >
                    {activeLang === 'cn' ? '删除' : 'Delete'}
                  </button>
                </div>

                <div className="grid gap-3">
                  <input
                    value={system.name || ''}
                    onChange={(e) => {
                      const nextSystems = [...(hardware.hpc?.systems || [])];
                      nextSystems[systemIndex] = { ...system, name: e.target.value };
                      updateHardware({ ...hardware, hpc: { ...hardware.hpc, systems: nextSystems } });
                    }}
                    placeholder={activeLang === 'cn' ? '系统名称' : 'System name'}
                    className="rounded-none border border-slate-300 bg-white px-3 py-2 text-sm"
                  />

                  {(system.specs || []).map((spec, specIndex) => (
                    <div key={`${spec.label}-${specIndex}`} className="grid gap-2 md:grid-cols-[180px_1fr_auto]">
                      <input
                        value={spec.label || ''}
                        onChange={(e) => {
                          const nextSystems = [...(hardware.hpc?.systems || [])];
                          const nextSpecs = [...(system.specs || [])];
                          nextSpecs[specIndex] = { ...spec, label: e.target.value };
                          nextSystems[systemIndex] = { ...system, specs: nextSpecs };
                          updateHardware({ ...hardware, hpc: { ...hardware.hpc, systems: nextSystems } });
                        }}
                        placeholder={activeLang === 'cn' ? '字段名' : 'Label'}
                        className="rounded-none border border-slate-300 bg-white px-3 py-2 text-sm"
                      />
                      <input
                        value={spec.value || ''}
                        onChange={(e) => {
                          const nextSystems = [...(hardware.hpc?.systems || [])];
                          const nextSpecs = [...(system.specs || [])];
                          nextSpecs[specIndex] = { ...spec, value: e.target.value };
                          nextSystems[systemIndex] = { ...system, specs: nextSpecs };
                          updateHardware({ ...hardware, hpc: { ...hardware.hpc, systems: nextSystems } });
                        }}
                        placeholder={activeLang === 'cn' ? '字段值' : 'Value'}
                        className="rounded-none border border-slate-300 bg-white px-3 py-2 text-sm"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const nextSystems = [...(hardware.hpc?.systems || [])];
                          const nextSpecs = (system.specs || []).filter((_, index) => index !== specIndex);
                          nextSystems[systemIndex] = { ...system, specs: nextSpecs };
                          updateHardware({ ...hardware, hpc: { ...hardware.hpc, systems: nextSystems } });
                        }}
                        className="rounded-none border border-rose-200 px-3 py-2 text-xs text-rose-600 hover:bg-rose-50"
                      >
                        {activeLang === 'cn' ? '删' : 'Del'}
                      </button>
                    </div>
                  ))}

                  <button
                    type="button"
                    onClick={() => {
                      const nextSystems = [...(hardware.hpc?.systems || [])];
                      const nextSpecs = [...(system.specs || []), { label: '', value: '' }];
                      nextSystems[systemIndex] = { ...system, specs: nextSpecs };
                      updateHardware({ ...hardware, hpc: { ...hardware.hpc, systems: nextSystems } });
                    }}
                    className="w-fit rounded-none border border-slate-300 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
                  >
                    {activeLang === 'cn' ? '新增规格' : 'Add Spec'}
                  </button>
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={() =>
                updateHardware({
                  ...hardware,
                  hpc: {
                    ...hardware.hpc,
                    systems: [...(hardware.hpc?.systems || []), { name: '', specs: [{ label: '', value: '' }] }],
                  },
                })
              }
              className="rounded-none border border-slate-300 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
            >
              {activeLang === 'cn' ? '新增系统' : 'Add System'}
            </button>
          </div>
        </div>
      </div>

      <div className="rounded-none border border-slate-200 bg-slate-50 p-4">
        <h3 className="mb-3 text-base font-semibold text-slate-900">
          {activeLang === 'cn' ? '计算环境软件' : 'Computing environment'}
        </h3>
        <p className="mb-3 text-sm text-slate-500">
          {activeLang === 'cn' ? '这里只介绍计算设施上的软件。产品页的软件下载请在文档管理中维护。' : 'Describe installed software here. Manage product downloads in Document Management.'}
        </p>
        <div className="grid gap-4">
          <input
            value={software?.title || ''}
            onChange={(e) => updateSoftware({ ...software, title: e.target.value })}
            placeholder={activeLang === 'cn' ? '模块标题' : 'Section title'}
            className="rounded-none border border-slate-300 bg-white px-3 py-2 text-sm"
          />

          {(software?.categories || []).map((category, categoryIndex) => (
            <div key={`${category.name}-${categoryIndex}`} className="rounded-none border border-slate-200 bg-white p-4">
              <div className="mb-3 flex items-center justify-between">
                <input
                  value={category.name || ''}
                  onChange={(e) => {
                    const nextCategories = [...(software.categories || [])];
                    nextCategories[categoryIndex] = { ...category, name: e.target.value };
                    updateSoftware({ ...software, categories: nextCategories });
                  }}
                  placeholder={activeLang === 'cn' ? '分类名称' : 'Category name'}
                  className="flex-1 rounded-none border border-slate-300 bg-white px-3 py-2 text-sm"
                />
                <button
                  type="button"
                  onClick={() =>
                    updateSoftware({
                      ...software,
                      categories: (software.categories || []).filter((_, index) => index !== categoryIndex),
                    })
                  }
                  className="ml-3 rounded-none border border-rose-200 px-3 py-2 text-xs text-rose-600 hover:bg-rose-50"
                >
                  {activeLang === 'cn' ? '删除分类' : 'Delete Category'}
                </button>
              </div>
              <TextListEditor
                title={activeLang === 'cn' ? '条目' : 'Items'}
                items={category.items || []}
                onChange={(items) => {
                  const nextCategories = [...(software.categories || [])];
                  nextCategories[categoryIndex] = { ...category, items };
                  updateSoftware({ ...software, categories: nextCategories });
                }}
                addLabel={activeLang === 'cn' ? '新增条目' : 'Add Item'}
              />
            </div>
          ))}

          <button
            type="button"
            onClick={() =>
              updateSoftware({
                ...software,
                categories: [...(software.categories || []), { name: '', items: [''] }],
              })
            }
            className="w-fit rounded-none border border-slate-300 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
          >
            {activeLang === 'cn' ? '新增分类' : 'Add Category'}
          </button>
        </div>
      </div>

      <div className="rounded-none border border-slate-200 bg-slate-50 p-4">
        <h3 className="mb-3 text-base font-semibold text-slate-900">
          {activeLang === 'cn' ? '用户手册' : 'User Manuals'}
        </h3>
        <div className="grid gap-3">
          <input
            value={userManuals?.title || ''}
            onChange={(e) => updateUserManuals({ ...userManuals, title: e.target.value })}
            placeholder={activeLang === 'cn' ? '模块标题' : 'Section title'}
            className="rounded-none border border-slate-300 bg-white px-3 py-2 text-sm"
          />
          {docsFailed && <p role="alert" className="text-sm text-red-600">{activeLang === 'cn' ? '文档列表加载失败' : 'Failed to load documents'}</p>}
          {manuals.map((item, index) => {
            const title = typeof item === 'string' ? item : item.title;
            const docId = typeof item === 'string' ? undefined : item.docId;
            return (
              <div key={index} className="grid min-w-0 gap-2 sm:grid-cols-[1fr_1fr_auto]">
                <input aria-label={activeLang === 'cn' ? '手册名称' : 'Manual title'} value={title}
                  className="min-w-0 rounded-none border border-slate-300 px-3 py-2 text-sm"
                  onChange={e => changeManual(index, docId ? { title: e.target.value, docId } : e.target.value)} />
                <select aria-label={activeLang === 'cn' ? '关联文档' : 'Linked document'} value={docId ?? ''}
                  className="min-w-0 rounded-none border border-slate-300 bg-white px-3 py-2 text-sm"
                  onChange={e => {
                    const doc = docs.find(d => d.id === Number(e.target.value));
                    changeManual(index, doc ? { title: title.trim() || doc.docName, docId: doc.id } : title);
                  }}>
                  <option value="">{activeLang === 'cn' ? '仅文字' : 'Text only'}</option>
                  {docId && !docs.some(doc => doc.id === docId) && <option value={docId}>{activeLang === 'cn' ? '文档不可用' : 'Unavailable'} #{docId}</option>}
                  {docs.map(doc => <option key={doc.id} value={doc.id}>{doc.docName} (#{doc.id})</option>)}
                </select>
                <button type="button" title={activeLang === 'cn' ? '删除手册' : 'Remove manual'} className="p-2 text-red-600 hover:bg-red-50"
                  onClick={() => updateUserManuals({ ...userManuals, items: manuals.filter((_, i) => i !== index) })}>
                  <Trash2 size={16} />
                </button>
              </div>
            );
          })}
          <button type="button" className="justify-self-start rounded-none border border-slate-300 bg-white px-3 py-2 text-sm text-blue-600 hover:bg-blue-50"
            onClick={() => updateUserManuals({ ...userManuals, items: [...manuals, ''] })}>
            {activeLang === 'cn' ? '新增手册' : 'Add Manual'}
          </button>
        </div>
      </div>
    </div>
  );
};
