import type React from 'react';
import { X } from 'lucide-react';
import type { CreateDatasetRequest } from '../../../services/adminDatasetService';
import { adminPrimaryButtonClass, adminSecondaryButtonClass } from '../adminUi';
import type { LanguageCode } from './types';

interface CreateDatasetModalProps {
  language: LanguageCode;
  newDataset: CreateDatasetRequest;
  onNewDatasetChange: React.Dispatch<React.SetStateAction<CreateDatasetRequest>>;
  onClose: () => void;
  onCreateDataset: () => void;
}

export const CreateDatasetModal: React.FC<CreateDatasetModalProps> = ({
  language,
  newDataset,
  onNewDatasetChange,
  onClose,
  onCreateDataset,
}) => {
  return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="mx-4 max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-none bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 p-4">
              <h3 className="text-lg font-semibold text-slate-900">
                {language === 'cn' ? '创建新数据集' : 'Create New Dataset'}
              </h3>
              <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-4 p-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  {language === 'cn' ? '数据集 ID *' : 'Dataset ID *'}
                </label>
                <input
                  type="text"
                  value={newDataset.id}
                  onChange={(e) => onNewDatasetChange((prev) => ({ ...prev, id: e.target.value }))}
                  className="w-full rounded-none border border-slate-300 px-3 py-2 focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g. landbench"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  {language === 'cn' ? '数据集名称 *' : 'Dataset Name *'}
                </label>
                <input
                  type="text"
                  value={newDataset.name}
                  onChange={(e) => onNewDatasetChange((prev) => ({ ...prev, name: e.target.value }))}
                  className="w-full rounded-none border border-slate-300 px-3 py-2 focus:ring-2 focus:ring-blue-500"
                  placeholder={language === 'cn' ? '输入数据集名称' : 'Dataset name'}
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  {language === 'cn' ? '简短描述' : 'Short Description'}
                </label>
                <textarea
                  value={newDataset.description || ''}
                  onChange={(e) => onNewDatasetChange((prev) => ({ ...prev, description: e.target.value }))}
                  rows={3}
                  className="w-full rounded-none border border-slate-300 px-3 py-2 focus:ring-2 focus:ring-blue-500"
                  placeholder={language === 'cn' ? '简短描述' : 'Short description'}
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  {language === 'cn' ? '详细描述' : 'Long Description'}
                </label>
                <textarea
                  value={newDataset.longDescription || ''}
                  onChange={(e) => onNewDatasetChange((prev) => ({ ...prev, longDescription: e.target.value }))}
                  rows={4}
                  className="w-full rounded-none border border-slate-300 px-3 py-2 focus:ring-2 focus:ring-blue-500"
                  placeholder={language === 'cn' ? '详细描述' : 'Long description'}
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  {language === 'cn' ? '访问权限' : 'Access Level'}
                </label>
                <select
                  value={newDataset.accessLevel || 'Public'}
                  onChange={(e) => onNewDatasetChange((prev) => ({ ...prev, accessLevel: e.target.value }))}
                  className="w-full rounded-none border border-slate-300 px-3 py-2 focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Public">Public</option>
                  <option value="Restricted">Restricted</option>
                  <option value="Private">Private</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-3 border-t border-slate-200 p-4">
              <button onClick={onClose} className={adminSecondaryButtonClass}>
                {language === 'cn' ? '取消' : 'Cancel'}
              </button>
              <button onClick={onCreateDataset} className={adminPrimaryButtonClass}>
                {language === 'cn' ? '创建' : 'Create'}
              </button>
            </div>
          </div>
        </div>
  );
};
