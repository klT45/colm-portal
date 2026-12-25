import React, { useEffect, useState } from 'react';
import { useLanguage } from '../../contexts/LanguageContext';
import {
  adminDatasetService,
  CreateDatasetRequest,
  DatasetDto,
  KeywordDto,
  UpdateDatasetRequest,
  UpdateVariableRequest,
  VariableDto,
} from '../../services/adminDatasetService';
import { UploadedMedia } from '../../services/adminMediaService';
import { FileUploadField, ImageUploadField } from './pageManagement/SharedEditors';
import { FileBrowserModal } from '../../components/FileBrowserModal';
import {
  AlertCircle,
  CheckCircle,
  Database,
  Edit3,
  ExternalLink,
  File,
  FileText,
  FolderSearch,
  Image,
  Link,
  Plus,
  RefreshCw,
  Save,
  Tag,
  X,
} from 'lucide-react';
import {
  adminHeaderActionsClass,
  adminHeaderCardClass,
  adminIconButtonClass,
  adminPageShellClass,
  adminPrimaryButtonClass,
  adminSecondaryButtonClass,
} from './adminUi';

export const AdminDatasetManagement: React.FC = () => {
  const { language } = useLanguage();
  const [datasets, setDatasets] = useState<DatasetDto[]>([]);
  const [keywords, setKeywords] = useState<KeywordDto[]>([]);
  const [selectedDataset, setSelectedDataset] = useState<DatasetDto | null>(null);
  const [variables, setVariables] = useState<VariableDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'info' | 'keywords' | 'variables'>('info');
  const [editingDataset, setEditingDataset] = useState<UpdateDatasetRequest>({});
  const [editingVariable, setEditingVariable] = useState<VariableDto | null>(null);
  const [newKeyword, setNewKeyword] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newDataset, setNewDataset] = useState<CreateDatasetRequest>({
    id: '',
    name: '',
    description: '',
    longDescription: '',
    accessLevel: 'Public',
  });
  // 文件浏览器：记录当前要填充的目标字段，null 表示不打开
  const [fileBrowserTarget, setFileBrowserTarget] = useState<
    | { kind: 'dataset'; field: 'downloadUrl' | 'documentationUrl' }
    | { kind: 'variable' }
    | null
  >(null);

  useEffect(() => {
    fetchData();
  }, []);

  const showSuccess = (message: string) => {
    setSuccess(message);
    setTimeout(() => setSuccess(null), 3000);
  };

  const showError = (message: string) => {
    setError(message);
  };

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [datasetsData, keywordsData] = await Promise.all([
        adminDatasetService.getAllDatasets(),
        adminDatasetService.getAllKeywords(),
      ]);
      setDatasets(datasetsData);
      setKeywords(keywordsData);

      if (selectedDataset) {
        const refreshed = datasetsData.find((item) => item.id === selectedDataset.id) || null;
        setSelectedDataset(refreshed);
      }
    } catch (err) {
      console.error(err);
      showError(language === 'cn' ? '获取数据失败' : 'Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const selectDataset = async (dataset: DatasetDto) => {
    setSelectedDataset(dataset);
    setEditingDataset({});
    setEditingVariable(null);
    setActiveTab('info');
    try {
      const vars = await adminDatasetService.getVariablesForDataset(dataset.id);
      setVariables(vars);
    } catch (err) {
      console.error('Failed to fetch variables:', err);
      showError(language === 'cn' ? '获取变量列表失败' : 'Failed to fetch variables');
    }
  };

  const handleDatasetFieldChange = (field: keyof UpdateDatasetRequest, value: string) => {
    setEditingDataset((prev) => ({ ...prev, [field]: value }));
  };

  const saveDataset = async () => {
    if (!selectedDataset) return;
    try {
      const updated = await adminDatasetService.patchDataset(selectedDataset.id, editingDataset);
      setSelectedDataset(updated);
      setDatasets((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
      showSuccess(language === 'cn' ? '数据集保存成功' : 'Dataset saved successfully');
    } catch (err) {
      console.error(err);
      showError(language === 'cn' ? '数据集保存失败' : 'Failed to save dataset');
    }
  };

  const handleVariableFieldChange = (field: keyof UpdateVariableRequest, value: string) => {
    if (!editingVariable) return;
    setEditingVariable((prev) => (prev ? { ...prev, [field]: value } : null));
  };

  const handleVariableUpload = (value: string, uploaded?: UploadedMedia) => {
    if (!editingVariable) return;
    setEditingVariable((prev) =>
      prev
        ? {
            ...prev,
            downloadUrl: value,
            filename: uploaded?.filename || prev.filename,
            size: uploaded?.size || prev.size,
          }
        : null
    );
  };

  /** 文件浏览器选择回调：根据 target 类型填充对应字段 */
  const handleFileBrowserSelect = (downloadUrl: string, fileName: string) => {
    if (!fileBrowserTarget) return;
    if (fileBrowserTarget.kind === 'dataset') {
      handleDatasetFieldChange(fileBrowserTarget.field, downloadUrl);
    } else if (fileBrowserTarget.kind === 'variable') {
      setEditingVariable((prev) =>
        prev ? { ...prev, downloadUrl, filename: prev.filename || fileName } : null
      );
    }
    setFileBrowserTarget(null);
  };

  const saveVariable = async (variable: VariableDto) => {
    if (!editingVariable) return;
    try {
      const updateData: UpdateVariableRequest = {
        name: editingVariable.name,
        description: editingVariable.description,
        unit: editingVariable.unit,
        filename: editingVariable.filename,
        size: editingVariable.size,
        downloadUrl: editingVariable.downloadUrl,
      };
      const updated = await adminDatasetService.patchVariable(variable.id, updateData);
      setVariables((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
      setEditingVariable(null);
      showSuccess(language === 'cn' ? '变量保存成功' : 'Variable saved successfully');
    } catch (err) {
      console.error(err);
      showError(language === 'cn' ? '变量保存失败' : 'Failed to save variable');
    }
  };

  const refreshSelectedDataset = async (datasetId: string) => {
    const updatedDataset = await adminDatasetService.getDataset(datasetId);
    setSelectedDataset(updatedDataset);
    setDatasets((prev) => prev.map((item) => (item.id === datasetId ? updatedDataset : item)));
  };

  const addKeywordToDataset = async (datasetId: string, keywordName: string) => {
    try {
      const keyword = keywords.find((item) => item.name === keywordName);
      if (!keyword) {
        const created = await adminDatasetService.createKeyword(keywordName);
        setKeywords((prev) => [...prev, created]);
        await adminDatasetService.addKeywordToDataset(datasetId, created.id);
      } else {
        await adminDatasetService.addKeywordToDataset(datasetId, keyword.id);
      }
      await refreshSelectedDataset(datasetId);
      setNewKeyword('');
      showSuccess(language === 'cn' ? '关键词添加成功' : 'Keyword added successfully');
    } catch (err) {
      console.error(err);
      showError(language === 'cn' ? '添加关键词失败' : 'Failed to add keyword');
    }
  };

  const removeKeywordFromDataset = async (datasetId: string, keywordId: number) => {
    try {
      await adminDatasetService.removeKeywordFromDataset(datasetId, keywordId);
      await refreshSelectedDataset(datasetId);
      showSuccess(language === 'cn' ? '关键词已移除' : 'Keyword removed');
    } catch (err) {
      console.error(err);
      showError(language === 'cn' ? '移除关键词失败' : 'Failed to remove keyword');
    }
  };

  const handleCreateDataset = async () => {
    if (!newDataset.id.trim() || !newDataset.name.trim()) {
      showError(language === 'cn' ? '数据集 ID 和名称不能为空' : 'Dataset ID and name are required');
      return;
    }

    try {
      const created = await adminDatasetService.createDataset(newDataset);
      setDatasets((prev) => [...prev, created]);
      setShowCreateModal(false);
      setNewDataset({
        id: '',
        name: '',
        description: '',
        longDescription: '',
        accessLevel: 'Public',
      });
      showSuccess(language === 'cn' ? '数据集创建成功' : 'Dataset created successfully');
    } catch (err) {
      console.error(err);
      showError(language === 'cn' ? '创建数据集失败' : 'Failed to create dataset');
    }
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <RefreshCw className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className={adminPageShellClass}>
      <div className={adminHeaderCardClass}>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-none bg-emerald-100">
              <Database className="h-6 w-6 text-emerald-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">
                {language === 'cn' ? '数据集管理' : 'Dataset Management'}
              </h1>
              <p className="text-sm text-slate-500">
                {language === 'cn'
                  ? '统一维护数据集信息、关键词和变量文件。'
                  : 'Manage dataset metadata, keywords, and variable files.'}
              </p>
            </div>
          </div>
          <div className={adminHeaderActionsClass}>
            <button onClick={() => setShowCreateModal(true)} className={adminPrimaryButtonClass}>
              <Plus className="h-4 w-4" />
              {language === 'cn' ? '新建数据集' : 'Create Dataset'}
            </button>
            <button onClick={fetchData} className={adminSecondaryButtonClass}>
              <RefreshCw className="h-4 w-4" />
              {language === 'cn' ? '刷新' : 'Refresh'}
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-none bg-red-50 p-4 text-red-700">
          <AlertCircle className="h-5 w-5" />
          <span>{error}</span>
          <button onClick={() => setError(null)} className={`ml-auto ${adminIconButtonClass}`}>
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {success && (
        <div className="flex items-center gap-2 rounded-none bg-emerald-50 p-4 text-emerald-700">
          <CheckCircle className="h-5 w-5" />
          <span>{success}</span>
          <button onClick={() => setSuccess(null)} className={`ml-auto ${adminIconButtonClass}`}>
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="overflow-hidden rounded-none border border-slate-200 bg-white">
          <div className="border-b border-slate-100 bg-slate-50 p-4">
            <h2 className="flex items-center gap-2 font-semibold text-slate-900">
              <FileText className="h-4 w-4" />
              {language === 'cn' ? '数据集列表' : 'Datasets'}
              <span className="ml-auto text-sm font-normal text-slate-500">{datasets.length}</span>
            </h2>
          </div>
          <div className="max-h-[600px] divide-y divide-slate-100 overflow-y-auto">
            {datasets.map((dataset) => (
              <button
                key={dataset.id}
                onClick={() => selectDataset(dataset)}
                className={`w-full p-4 text-left transition-colors hover:bg-slate-50 ${
                  selectedDataset?.id === dataset.id ? 'border-l-4 border-blue-600 bg-blue-50' : ''
                }`}
              >
                <p className="truncate font-medium text-slate-900">{dataset.name}</p>
                <p className="mt-1 truncate text-sm text-slate-500">{dataset.description || '-'}</p>
                <div className="mt-2 flex items-center gap-2">
                  <span
                    className={`rounded-none px-2 py-0.5 text-xs ${
                      dataset.accessLevel === 'Public'
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-amber-100 text-amber-700'
                    }`}
                  >
                    {dataset.accessLevel || 'Public'}
                  </span>
                  {dataset.keywords?.slice(0, 2).map((keyword) => (
                    <span
                      key={keyword}
                      className="rounded-none bg-slate-100 px-2 py-0.5 text-xs text-slate-600"
                    >
                      {keyword}
                    </span>
                  ))}
                </div>
              </button>
            ))}
            {datasets.length === 0 && (
              <div className="p-8 text-center text-slate-500">
                {language === 'cn' ? '暂无数据集' : 'No datasets'}
              </div>
            )}
          </div>
        </div>

        <div className="overflow-hidden rounded-none border border-slate-200 bg-white lg:col-span-2">
          {selectedDataset ? (
            <>
              <div className="flex border-b border-slate-200">
                <button
                  onClick={() => setActiveTab('info')}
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
                  onClick={() => setActiveTab('keywords')}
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
                  onClick={() => setActiveTab('variables')}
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
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                      <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                          {language === 'cn' ? '简短描述' : 'Short Description'}
                        </label>
                        <textarea
                          value={editingDataset.description ?? selectedDataset.description ?? ''}
                          onChange={(e) => handleDatasetFieldChange('description', e.target.value)}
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
                          onChange={(e) => handleDatasetFieldChange('longDescription', e.target.value)}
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
                          onChange={(e) => handleDatasetFieldChange('accessLevel', e.target.value)}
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
                          onChange={(value) => handleDatasetFieldChange('imageUrl', value)}
                          uploadScope="dataset"
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                          {language === 'cn' ? '介绍图片' : 'Intro Image URL'}
                        </label>
                        <ImageUploadField
                          value={editingDataset.introImageUrl ?? selectedDataset.introImageUrl ?? ''}
                          onChange={(value) => handleDatasetFieldChange('introImageUrl', value)}
                          uploadScope="dataset"
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                          {language === 'cn' ? '预览图片' : 'Preview Image URL'}
                        </label>
                        <ImageUploadField
                          value={editingDataset.previewImageUrl ?? selectedDataset.previewImageUrl ?? ''}
                          onChange={(value) => handleDatasetFieldChange('previewImageUrl', value)}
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
                              onChange={(value) => handleDatasetFieldChange('downloadUrl', value)}
                              uploadScope={`dataset-${selectedDataset.id}`}
                              accept=".zip,.gz,.tar,.nc,.csv,.txt,.json,.xlsx,.xls,.pdf"
                              placeholder="https://... or /uploads/files/..."
                            />
                          </div>
                          <button
                            type="button"
                            onClick={() => setFileBrowserTarget({ kind: 'dataset', field: 'downloadUrl' })}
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
                            onChange={(e) => handleDatasetFieldChange('documentationUrl', e.target.value)}
                            className="min-w-0 flex-1 rounded-none border border-slate-300 px-3 py-2 focus:border-blue-500 focus:ring-2 focus:ring-blue-500"
                            placeholder="https://..."
                          />
                          <button
                            type="button"
                            onClick={() => setFileBrowserTarget({ kind: 'dataset', field: 'documentationUrl' })}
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
                      <button onClick={saveDataset} className={adminPrimaryButtonClass}>
                        <Save className="h-4 w-4" />
                        {language === 'cn' ? '保存修改' : 'Save Changes'}
                      </button>
                    </div>
                  </div>
                )}

                {activeTab === 'keywords' && (
                  <div className="space-y-6">
                    <div>
                      <h3 className="mb-3 text-sm font-medium text-slate-700">
                        {language === 'cn' ? '当前关键词' : 'Current Keywords'}
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        {selectedDataset.keywords?.map((keyword) => {
                          const keywordObj = keywords.find((item) => item.name === keyword);
                          return (
                            <span
                              key={keyword}
                              className="inline-flex items-center gap-1 rounded-none bg-blue-100 px-3 py-1 text-sm text-blue-700"
                            >
                              <Tag className="h-3 w-3" />
                              {keyword}
                              <button
                                onClick={() =>
                                  keywordObj && removeKeywordFromDataset(selectedDataset.id, keywordObj.id)
                                }
                                className="ml-1 hover:text-red-600"
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </span>
                          );
                        })}
                        {(!selectedDataset.keywords || selectedDataset.keywords.length === 0) && (
                          <span className="text-sm text-slate-400">
                            {language === 'cn' ? '暂无关键词' : 'No keywords'}
                          </span>
                        )}
                      </div>
                    </div>

                    <div>
                      <h3 className="mb-3 text-sm font-medium text-slate-700">
                        {language === 'cn' ? '添加关键词' : 'Add Keyword'}
                      </h3>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={newKeyword}
                          onChange={(e) => setNewKeyword(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' && newKeyword.trim()) {
                              addKeywordToDataset(selectedDataset.id, newKeyword.trim());
                            }
                          }}
                          placeholder={language === 'cn' ? '输入关键词名称...' : 'Enter keyword name...'}
                          className="flex-1 rounded-none border border-slate-300 px-3 py-2 focus:border-blue-500 focus:ring-2 focus:ring-blue-500"
                        />
                        <button
                          onClick={() => newKeyword.trim() && addKeywordToDataset(selectedDataset.id, newKeyword.trim())}
                          disabled={!newKeyword.trim()}
                          className="rounded-none bg-blue-600 px-4 py-2 text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      </div>
                      <p className="mt-2 text-xs text-slate-500">
                        {language === 'cn' ? '按回车可快速添加关键词。' : 'Press Enter to add a keyword.'}
                      </p>
                    </div>

                    <div>
                      <h3 className="mb-3 text-sm font-medium text-slate-700">
                        {language === 'cn' ? '全部关键词' : 'All Keywords'}
                      </h3>
                      <div className="flex max-h-40 flex-wrap gap-2 overflow-y-auto">
                        {keywords.map((keyword) => (
                          <span
                            key={keyword.id}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-none bg-slate-100 px-2 py-1 text-sm text-slate-600 hover:bg-slate-200"
                            onClick={() => addKeywordToDataset(selectedDataset.id, keyword.name)}
                          >
                            <Plus className="h-3 w-3" />
                            {keyword.name}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'variables' && (
                  <div className="space-y-4">
                    <div className="text-sm text-slate-500">
                      {language === 'cn' ? '共' : 'Total'} {variables.length}{' '}
                      {language === 'cn' ? '个变量' : 'variables'}
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="bg-slate-50 text-left">
                            <th className="px-4 py-3 font-medium text-slate-700">
                              {language === 'cn' ? '变量名' : 'Name'}
                            </th>
                            <th className="px-4 py-3 font-medium text-slate-700">
                              {language === 'cn' ? '描述' : 'Description'}
                            </th>
                            <th className="px-4 py-3 font-medium text-slate-700">
                              {language === 'cn' ? '单位' : 'Unit'}
                            </th>
                            <th className="px-4 py-3 font-medium text-slate-700">
                              {language === 'cn' ? '年份' : 'Year'}
                            </th>
                            <th className="px-4 py-3 font-medium text-slate-700">
                              {language === 'cn' ? '文件名' : 'Filename'}
                            </th>
                            <th className="px-4 py-3 font-medium text-slate-700">
                              {language === 'cn' ? '下载地址' : 'Download URL'}
                            </th>
                            <th className="px-4 py-3 font-medium text-slate-700">
                              {language === 'cn' ? '操作' : 'Actions'}
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {variables.map((variable) => (
                            <tr key={variable.id} className="hover:bg-slate-50">
                              <td className="px-4 py-3">
                                {editingVariable?.id === variable.id ? (
                                  <input
                                    type="text"
                                    value={editingVariable.name}
                                    onChange={(e) => handleVariableFieldChange('name', e.target.value)}
                                    className="w-full rounded-none border border-slate-300 px-2 py-1 focus:ring-2 focus:ring-blue-500"
                                  />
                                ) : (
                                  <span className="font-mono text-blue-600">{variable.name}</span>
                                )}
                              </td>
                              <td className="px-4 py-3">
                                {editingVariable?.id === variable.id ? (
                                  <input
                                    type="text"
                                    value={editingVariable.description || ''}
                                    onChange={(e) => handleVariableFieldChange('description', e.target.value)}
                                    className="w-full rounded-none border border-slate-300 px-2 py-1 focus:ring-2 focus:ring-blue-500"
                                  />
                                ) : (
                                  <span className="text-slate-600">{variable.description || '-'}</span>
                                )}
                              </td>
                              <td className="px-4 py-3">
                                {editingVariable?.id === variable.id ? (
                                  <input
                                    type="text"
                                    value={editingVariable.unit || ''}
                                    onChange={(e) => handleVariableFieldChange('unit', e.target.value)}
                                    className="w-20 rounded-none border border-slate-300 px-2 py-1 focus:ring-2 focus:ring-blue-500"
                                  />
                                ) : (
                                  <span className="text-slate-600">{variable.unit || '-'}</span>
                                )}
                              </td>
                              <td className="px-4 py-3 text-slate-600">{variable.year}</td>
                              <td className="px-4 py-3">
                                {editingVariable?.id === variable.id ? (
                                  <input
                                    type="text"
                                    value={editingVariable.filename || ''}
                                    onChange={(e) => handleVariableFieldChange('filename', e.target.value)}
                                    className="w-full rounded-none border border-slate-300 px-2 py-1 focus:ring-2 focus:ring-blue-500"
                                  />
                                ) : (
                                  <span className="font-mono text-xs text-slate-500">{variable.filename}</span>
                                )}
                              </td>
                              <td className="px-4 py-3">
                                {editingVariable?.id === variable.id ? (
                                  <div className="flex gap-1.5">
                                    <div className="min-w-0 flex-1">
                                      <FileUploadField
                                        value={editingVariable.downloadUrl || ''}
                                        onChange={handleVariableUpload}
                                        uploadScope={`dataset-${selectedDataset.id || 'variable'}`}
                                        accept=".nc,.csv,.txt,.json,.zip,.gz"
                                        placeholder="data/dataset/... or /uploads/files/..."
                                      />
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() => setFileBrowserTarget({ kind: 'variable' })}
                                      className="mt-0.5 inline-flex flex-shrink-0 items-center rounded-none border border-slate-300 bg-white px-2 py-1.5 text-xs text-slate-500 transition hover:border-blue-400 hover:bg-blue-50 hover:text-blue-700"
                                      title={language === 'cn' ? '从服务器文件中选择' : 'Browse server files'}
                                    >
                                      <FolderSearch className="h-3.5 w-3.5" />
                                    </button>
                                  </div>
                                ) : (
                                  <a
                                    href={variable.downloadUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center gap-1 text-blue-600 hover:text-blue-800"
                                  >
                                    <Link className="h-3 w-3" />
                                    <ExternalLink className="h-3 w-3" />
                                  </a>
                                )}
                              </td>
                              <td className="px-4 py-3">
                                {editingVariable?.id === variable.id ? (
                                  <div className="flex gap-1">
                                    <button
                                      onClick={() => saveVariable(variable)}
                                      className="rounded-none p-1 text-emerald-600 hover:bg-emerald-50"
                                      title={language === 'cn' ? '保存' : 'Save'}
                                    >
                                      <CheckCircle className="h-4 w-4" />
                                    </button>
                                    <button
                                      onClick={() => setEditingVariable(null)}
                                      className="rounded-none p-1 text-slate-400 hover:bg-slate-100"
                                      title={language === 'cn' ? '取消' : 'Cancel'}
                                    >
                                      <X className="h-4 w-4" />
                                    </button>
                                  </div>
                                ) : (
                                  <button
                                    onClick={() => setEditingVariable(variable)}
                                    className="rounded-none p-1 text-slate-400 hover:bg-blue-50 hover:text-blue-600"
                                    title={language === 'cn' ? '编辑' : 'Edit'}
                                  >
                                    <Edit3 className="h-4 w-4" />
                                  </button>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      {variables.length === 0 && (
                        <div className="py-8 text-center text-slate-500">
                          {language === 'cn' ? '暂无变量' : 'No variables'}
                        </div>
                      )}
                    </div>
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
      </div>

      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="mx-4 max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-none bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 p-4">
              <h3 className="text-lg font-semibold text-slate-900">
                {language === 'cn' ? '创建新数据集' : 'Create New Dataset'}
              </h3>
              <button onClick={() => setShowCreateModal(false)} className="text-slate-400 hover:text-slate-600">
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
                  onChange={(e) => setNewDataset((prev) => ({ ...prev, id: e.target.value }))}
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
                  onChange={(e) => setNewDataset((prev) => ({ ...prev, name: e.target.value }))}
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
                  onChange={(e) => setNewDataset((prev) => ({ ...prev, description: e.target.value }))}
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
                  onChange={(e) => setNewDataset((prev) => ({ ...prev, longDescription: e.target.value }))}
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
                  onChange={(e) => setNewDataset((prev) => ({ ...prev, accessLevel: e.target.value }))}
                  className="w-full rounded-none border border-slate-300 px-3 py-2 focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Public">Public</option>
                  <option value="Restricted">Restricted</option>
                  <option value="Private">Private</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-3 border-t border-slate-200 p-4">
              <button onClick={() => setShowCreateModal(false)} className={adminSecondaryButtonClass}>
                {language === 'cn' ? '取消' : 'Cancel'}
              </button>
              <button onClick={handleCreateDataset} className={adminPrimaryButtonClass}>
                {language === 'cn' ? '创建' : 'Create'}
              </button>
            </div>
          </div>
        </div>
      )}

      {fileBrowserTarget && (
        <FileBrowserModal
          title={language === 'cn' ? '选择服务器文件' : 'Browse Server Files'}
          onClose={() => setFileBrowserTarget(null)}
          onSelect={handleFileBrowserSelect}
        />
      )}
    </div>
  );
};
