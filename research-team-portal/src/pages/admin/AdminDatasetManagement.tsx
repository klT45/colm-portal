import React, { useEffect, useState } from 'react';
import { useLanguage } from '../../contexts/LanguageContext';
import { adminDatasetService } from '../../services/adminDatasetService';
import type {
  CreateDatasetRequest,
  DatasetDto,
  KeywordDto,
  UpdateDatasetRequest,
  UpdateVariableRequest,
  VariableDto,
} from '../../services/adminDatasetService';
import type { UploadedMedia } from '../../services/adminMediaService';
import { FileBrowserModal } from '../../components/FileBrowserModal';
import { AlertCircle, CheckCircle, Database, Plus, RefreshCw, X } from 'lucide-react';
import {
  adminHeaderActionsClass,
  adminHeaderCardClass,
  adminIconButtonClass,
  adminPageShellClass,
  adminPrimaryButtonClass,
  adminSecondaryButtonClass,
} from './adminUi';
import type { ActiveTab, FileBrowserTarget } from './datasetManagement/types';
import { DatasetListPanel } from './datasetManagement/DatasetListPanel';
import { DatasetDetailPanel } from './datasetManagement/DatasetDetailPanel';
import { CreateDatasetModal } from './datasetManagement/CreateDatasetModal';

export const AdminDatasetManagement: React.FC = () => {
  const { language } = useLanguage();
  const [datasets, setDatasets] = useState<DatasetDto[]>([]);
  const [keywords, setKeywords] = useState<KeywordDto[]>([]);
  const [selectedDataset, setSelectedDataset] = useState<DatasetDto | null>(null);
  const [variables, setVariables] = useState<VariableDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<ActiveTab>('info');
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
  const [fileBrowserTarget, setFileBrowserTarget] = useState<FileBrowserTarget>(null);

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
        <DatasetListPanel
          language={language}
          datasets={datasets}
          selectedDataset={selectedDataset}
          onSelectDataset={selectDataset}
        />
        <DatasetDetailPanel
          language={language}
          selectedDataset={selectedDataset}
          activeTab={activeTab}
          onActiveTabChange={setActiveTab}
          editingDataset={editingDataset}
          onDatasetFieldChange={handleDatasetFieldChange}
          onSaveDataset={saveDataset}
          onOpenFileBrowser={setFileBrowserTarget}
          keywords={keywords}
          newKeyword={newKeyword}
          onNewKeywordChange={setNewKeyword}
          onAddKeyword={addKeywordToDataset}
          onRemoveKeyword={removeKeywordFromDataset}
          variables={variables}
          editingVariable={editingVariable}
          onVariableFieldChange={handleVariableFieldChange}
          onVariableUpload={handleVariableUpload}
          onSaveVariable={saveVariable}
          onEditVariable={setEditingVariable}
        />
      </div>

      {showCreateModal && (
        <CreateDatasetModal
          language={language}
          newDataset={newDataset}
          onNewDatasetChange={setNewDataset}
          onClose={() => setShowCreateModal(false)}
          onCreateDataset={handleCreateDataset}
        />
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
