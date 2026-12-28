import React, { useState } from 'react';
import { useLanguage } from '../../contexts/LanguageContext';
import { adminHeaderCardClass, adminPageShellClass, adminSegmentButton, adminSegmentClass } from './adminUi';
import { DocumentsPanel } from './docManagement/DocumentsPanel';
import { SoftwarePanel } from './docManagement/SoftwarePanel';
import { docLabels } from './docManagement/labels';

export const AdminDocManagement: React.FC = () => {
  const { language } = useLanguage();

  const [activeTab, setActiveTab] = useState<'docs' | 'software'>('docs');
  const labels = docLabels[language];
  const [typeId, setTypeId] = useState<number | null>(null);

  return (
    <div className={adminPageShellClass}>
      <div className={adminHeaderCardClass}>
        <h1 className="mb-4 text-2xl font-bold text-slate-900">
          {labels.documentManagement}
        </h1>

        <div className={adminSegmentClass}>
          <button onClick={() => setActiveTab('docs')} className={adminSegmentButton(activeTab === 'docs')}>
            {labels.documents}
          </button>
          <button
            onClick={() => setActiveTab('software')}
            className={adminSegmentButton(activeTab === 'software')}
          >
            {labels.software}
          </button>
        </div>
        {activeTab === 'software' && (
          <p className="mt-3 text-sm text-slate-500">
            {language === 'cn' ? '这里维护产品页的软件下载。计算环境介绍请在页面管理的计算设施中编辑。' : 'These downloads appear on Products. Edit computing environments under Page Management → Infrastructure.'}
          </p>
        )}
      </div>

      {activeTab === 'docs' ? (
        <DocumentsPanel typeId={typeId} onSelectType={setTypeId} />
      ) : (
        <SoftwarePanel />
      )}
    </div>
  );
};
