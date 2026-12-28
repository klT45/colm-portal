import type React from 'react';
import { Database, File, Image, Tag } from 'lucide-react';
import type {
  DatasetDto,
  KeywordDto,
  UpdateDatasetRequest,
  VariableDraft,
  VariableDto,
} from '../../../services/adminDatasetService';
import type { UploadedMedia } from '../../../services/adminMediaService';
import type { ActiveTab, FileBrowserTarget, LanguageCode } from './types';
import { DatasetInfoSection } from './DatasetInfoSection';
import { DatasetKeywordsSection } from './DatasetKeywordsSection';
import { VariableEditorSection } from './VariableEditorSection';

interface DatasetDetailPanelProps {
  language: LanguageCode;
  selectedDataset: DatasetDto | null;
  activeTab: ActiveTab;
  onActiveTabChange: (tab: ActiveTab) => void;
  editingDataset: UpdateDatasetRequest;
  onDatasetFieldChange: (field: keyof UpdateDatasetRequest, value: string) => void;
  onSaveDataset: () => void;
  onOpenFileBrowser: (target: FileBrowserTarget) => void;
  keywords: KeywordDto[];
  newKeyword: string;
  onNewKeywordChange: (value: string) => void;
  onAddKeyword: (datasetId: string, keywordName: string) => void;
  onRemoveKeyword: (datasetId: string, keywordId: number) => void;
  variables: VariableDto[];
  editingVariable: VariableDraft | null;
  onVariableFieldChange: (field: keyof VariableDraft, value: string | number) => void;
  onVariableUpload: (value: string, uploaded?: UploadedMedia) => void;
  onSaveVariable: () => void;
  loadingVariables: boolean;
  onDeleteRecord: (variable?: VariableDto) => void;
  onEditVariable: (variable: VariableDraft | null) => void;
}

export const DatasetDetailPanel: React.FC<DatasetDetailPanelProps> = ({
  language,
  selectedDataset,
  activeTab,
  onActiveTabChange,
  editingDataset,
  onDatasetFieldChange,
  onSaveDataset,
  onOpenFileBrowser,
  keywords,
  newKeyword,
  onNewKeywordChange,
  onAddKeyword,
  onRemoveKeyword,
  variables,
  editingVariable,
  onVariableFieldChange,
  onVariableUpload,
  onSaveVariable,
  loadingVariables,
  onDeleteRecord,
  onEditVariable,
}) => {
  return (
        <div className="overflow-hidden rounded-none border border-slate-200 bg-white lg:col-span-2">
          {selectedDataset ? (
            <>
              <div className="flex flex-wrap border-b border-slate-200">
                <button
                  onClick={() => onActiveTabChange('info')}
                  className={`px-3 py-3 text-sm sm:px-6 font-medium transition-colors ${
                    activeTab === 'info'
                      ? 'border-b-2 border-blue-600 text-blue-600'
                      : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  <Image className="mr-2 inline h-4 w-4" />
                  {language === 'cn' ? '基本信息' : 'Basic Info'}
                </button>
                <button
                  onClick={() => onActiveTabChange('keywords')}
                  className={`px-3 py-3 text-sm sm:px-6 font-medium transition-colors ${
                    activeTab === 'keywords'
                      ? 'border-b-2 border-blue-600 text-blue-600'
                      : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  <Tag className="mr-2 inline h-4 w-4" />
                  {language === 'cn' ? '关键词' : 'Keywords'}
                </button>
                <button
                  onClick={() => onActiveTabChange('variables')}
                  className={`px-3 py-3 text-sm sm:px-6 font-medium transition-colors ${
                    activeTab === 'variables'
                      ? 'border-b-2 border-blue-600 text-blue-600'
                      : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  <File className="mr-2 inline h-4 w-4" />
                  {language === 'cn' ? '变量列表' : 'Variables'}
                  <span className="ml-1 rounded-none bg-slate-100 px-1.5 py-0.5 text-xs">{variables.length}</span>
                </button>
              </div>

              <div className="p-6">
                {activeTab === 'info' && (
                  <DatasetInfoSection
                    language={language}
                    selectedDataset={selectedDataset}
                    editingDataset={editingDataset}
                    onDatasetFieldChange={onDatasetFieldChange}
                    onSaveDataset={onSaveDataset}
                    onOpenFileBrowser={onOpenFileBrowser}
                  />
                )}

                {activeTab === 'keywords' && (
                  <DatasetKeywordsSection
                    language={language}
                    selectedDataset={selectedDataset}
                    keywords={keywords}
                    newKeyword={newKeyword}
                    onNewKeywordChange={onNewKeywordChange}
                    onAddKeyword={onAddKeyword}
                    onRemoveKeyword={onRemoveKeyword}
                  />
                )}

                {activeTab === 'variables' && (loadingVariables ? (
                  <p className="text-sm text-slate-500">{language === 'cn' ? '加载中…' : 'Loading…'}</p>
                ) : (
                  <VariableEditorSection
                    language={language}
                    selectedDataset={selectedDataset}
                    variables={variables}
                    editingVariable={editingVariable}
                    onVariableFieldChange={onVariableFieldChange}
                    onVariableUpload={onVariableUpload}
                    onSaveVariable={onSaveVariable}
                    onDeleteVariable={onDeleteRecord}
                    onEditVariable={onEditVariable}
                    onOpenFileBrowser={onOpenFileBrowser}
                  />
                ))}
                {activeTab === 'info' && (
                  <div className="mt-6 border-t border-slate-200 pt-4">
                    <button onClick={() => onDeleteRecord()} className="rounded-none border border-slate-200 px-4 py-2 text-sm text-red-600 hover:bg-red-50">
                      {language === 'cn' ? '删除数据集' : 'Delete dataset'}
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="flex h-96 flex-col items-center justify-center text-slate-400">
              <Database className="mb-4 h-16 w-16" />
              <p>{language === 'cn' ? '请选择一个数据集进行编辑' : 'Select a dataset to edit'}</p>
            </div>
          )}
        </div>
  );
};
