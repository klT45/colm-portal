import React from 'react';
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
          {activeLang === 'cn' ? '系统软件' : 'Software'}
        </h3>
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
          <TextListEditor
            title={activeLang === 'cn' ? '手册列表' : 'Manuals'}
            items={userManuals?.items || []}
            onChange={(items) => updateUserManuals({ ...userManuals, items })}
            addLabel={activeLang === 'cn' ? '新增手册' : 'Add Manual'}
          />
        </div>
      </div>
    </div>
  );
};
