import type React from 'react';
import { FolderSearch, Save } from 'lucide-react';
import type { DatasetDto, UpdateDatasetRequest } from '../../../services/adminDatasetService';
import { FileUploadField, ImageUploadField } from '../pageManagement/SharedEditors';
import { adminPrimaryButtonClass } from '../adminUi';
import type { FileBrowserTarget, LanguageCode } from './types';

interface DatasetInfoSectionProps {
  language: LanguageCode;
  selectedDataset: DatasetDto;
  editingDataset: UpdateDatasetRequest;
  onDatasetFieldChange: (field: keyof UpdateDatasetRequest, value: string) => void;
  onSaveDataset: () => void;
  onOpenFileBrowser: (target: FileBrowserTarget) => void;
}

export const DatasetInfoSection: React.FC<DatasetInfoSectionProps> = ({
  language,
  selectedDataset,
  editingDataset,
  onDatasetFieldChange,
  onSaveDataset,
  onOpenFileBrowser,
}) => {
  return (
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                      <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                          {language === 'cn' ? '简短描述' : 'Short Description'}
                        </label>
                        <textarea
                          value={editingDataset.description ?? selectedDataset.description ?? ''}
                          onChange={(e) => onDatasetFieldChange('description', e.target.value)}
                          rows={3}
                          className="w-full rounded-none border border-slate-300 px-3 py-2 focus:border-blue-500 focus:ring-2 focus:ring-blue-500"
                          placeholder={language === 'cn' ? '输入简短描述...' : 'Enter short description...'}
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                          {language === 'cn' ? '详细描述' : 'Long Description'}
                        </label>
                        <textarea
                          value={editingDataset.longDescription ?? selectedDataset.longDescription ?? ''}
                          onChange={(e) => onDatasetFieldChange('longDescription', e.target.value)}
                          rows={5}
                          className="w-full rounded-none border border-slate-300 px-3 py-2 focus:border-blue-500 focus:ring-2 focus:ring-blue-500"
                          placeholder={language === 'cn' ? '输入详细描述...' : 'Enter long description...'}
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                          {language === 'cn' ? '访问权限' : 'Access Level'}
                        </label>
                        <select
                          value={editingDataset.accessLevel ?? selectedDataset.accessLevel ?? 'Public'}
                          onChange={(e) => onDatasetFieldChange('accessLevel', e.target.value)}
                          className="w-full rounded-none border border-slate-300 px-3 py-2 focus:border-blue-500 focus:ring-2 focus:ring-blue-500"
                        >
                          <option value="Public">Public</option>
                          <option value="Restricted">Restricted</option>
                          <option value="Private">Private</option>
                        </select>
                      </div>

                      <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                          {language === 'cn' ? '封面图片' : 'Image URL'}
                        </label>
                        <ImageUploadField
                          value={editingDataset.imageUrl ?? selectedDataset.imageUrl ?? ''}
                          onChange={(value) => onDatasetFieldChange('imageUrl', value)}
                          uploadScope="dataset"
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                          {language === 'cn' ? '介绍图片' : 'Intro Image URL'}
                        </label>
                        <ImageUploadField
                          value={editingDataset.introImageUrl ?? selectedDataset.introImageUrl ?? ''}
                          onChange={(value) => onDatasetFieldChange('introImageUrl', value)}
                          uploadScope="dataset"
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                          {language === 'cn' ? '预览图片' : 'Preview Image URL'}
                        </label>
                        <ImageUploadField
                          value={editingDataset.previewImageUrl ?? selectedDataset.previewImageUrl ?? ''}
                          onChange={(value) => onDatasetFieldChange('previewImageUrl', value)}
                          uploadScope="dataset"
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                          {language === 'cn' ? '下载链接' : 'Download URL'}
                        </label>
                        <div className="flex gap-2">
                          <div className="min-w-0 flex-1">
                            <FileUploadField
                              value={editingDataset.downloadUrl ?? selectedDataset.downloadUrl ?? ''}
                              onChange={(value) => onDatasetFieldChange('downloadUrl', value)}
                              uploadScope={`dataset-${selectedDataset.id}`}
                              accept=".zip,.gz,.tar,.nc,.csv,.txt,.json,.xlsx,.xls,.pdf"
                              placeholder="https://... or /uploads/files/..."
                            />
                          </div>
                          <button
                            type="button"
                            onClick={() => onOpenFileBrowser({ kind: 'dataset', field: 'downloadUrl' })}
                            className="mt-0.5 inline-flex flex-shrink-0 items-center gap-1.5 rounded-none border border-slate-300 bg-white px-3 py-2 text-sm text-slate-600 transition hover:border-blue-400 hover:bg-blue-50 hover:text-blue-700"
                            title={language === 'cn' ? '从服务器文件中选择' : 'Browse server files'}
                          >
                            <FolderSearch className="h-4 w-4" />
                            {language === 'cn' ? '浏览' : 'Browse'}
                          </button>
                        </div>
                      </div>

                      <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                          {language === 'cn' ? '文档链接' : 'Documentation URL'}
                        </label>
                        <div className="flex gap-2">
                          <input
                            type="url"
                            value={editingDataset.documentationUrl ?? selectedDataset.documentationUrl ?? ''}
                            onChange={(e) => onDatasetFieldChange('documentationUrl', e.target.value)}
                            className="min-w-0 flex-1 rounded-none border border-slate-300 px-3 py-2 focus:border-blue-500 focus:ring-2 focus:ring-blue-500"
                            placeholder="https://..."
                          />
                          <button
                            type="button"
                            onClick={() => onOpenFileBrowser({ kind: 'dataset', field: 'documentationUrl' })}
                            className="inline-flex flex-shrink-0 items-center gap-1.5 rounded-none border border-slate-300 bg-white px-3 py-2 text-sm text-slate-600 transition hover:border-blue-400 hover:bg-blue-50 hover:text-blue-700"
                            title={language === 'cn' ? '从服务器文件中选择' : 'Browse server files'}
                          >
                            <FolderSearch className="h-4 w-4" />
                            {language === 'cn' ? '浏览' : 'Browse'}
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-end">
                      <button onClick={onSaveDataset} className={adminPrimaryButtonClass}>
                        <Save className="h-4 w-4" />
                        {language === 'cn' ? '保存修改' : 'Save Changes'}
                      </button>
                    </div>
                  </div>
  );
};
