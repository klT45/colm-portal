import type React from 'react';
import { Database, File, Image, Tag } from 'lucide-react';
import type {
  DatasetDto,
  KeywordDto,
  UpdateDatasetRequest,
  UpdateVariableRequest,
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
  editingVariable: VariableDto | null;
  onVariableFieldChange: (field: keyof UpdateVariableRequest, value: string) => void;
  onVariableUpload: (value: string, uploaded?: UploadedMedia) => void;
  onSaveVariable: (variable: VariableDto) => void;
  onEditVariable: (variable: VariableDto | null) => void;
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
  onEditVariable,
}) => {
  return (
        <div className="overflow-hidden rounded-none border border-slate-200 bg-white lg:col-span-2">
          {selectedDataset ? (
            <>
              <div className="flex border-b border-slate-200">
                <button
                  onClick={() => onActiveTabChange('info')}
                  className={`px-6 py-3 text-sm font-medium transition-colors ${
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
                  className={`px-6 py-3 text-sm font-medium transition-colors ${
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
                  className={`px-6 py-3 text-sm font-medium transition-colors ${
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

                {activeTab === 'variables' && (
                  <VariableEditorSection
                    language={language}
                    selectedDataset={selectedDataset}
                    variables={variables}
                    editingVariable={editingVariable}
                    onVariableFieldChange={onVariableFieldChange}
                    onVariableUpload={onVariableUpload}
                    onSaveVariable={onSaveVariable}
                    onEditVariable={onEditVariable}
                    onOpenFileBrowser={onOpenFileBrowser}
                  />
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
