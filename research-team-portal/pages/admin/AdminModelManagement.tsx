import React, { useEffect, useState } from 'react';
import { useLanguage } from '../../contexts/LanguageContext';
import {
  adminModelService,
  CreateModelRequest,
  ModelDto,
  UpdateModelRequest,
  ModelFileDto,
  CreateModelFileRequest,
  UpdateModelFileRequest,
} from '../../services/adminModelService';
import {
  AlertCircle,
  Box,
  CheckCircle,
  Edit3,
  File,
  FileText,
  Folder,
  Plus,
  RefreshCw,
  Save,
  Trash2,
  X,
} from 'lucide-react';
import {
  adminDangerButtonClass,
  adminHeaderActionsClass,
  adminHeaderCardClass,
  adminIconButtonClass,
  adminIconDangerButtonClass,
  adminPageShellClass,
  adminPrimaryButtonClass,
  adminSecondaryButtonClass,
  adminSegmentButton,
  adminSegmentClass,
} from './adminUi';

type ActiveTab = 'info' | 'files';

const inputClass =
  'w-full rounded-none border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100';
const textareaClass = `${inputClass} min-h-[92px]`;

export const AdminModelManagement: React.FC = () => {
  const { language } = useLanguage();
  const [models, setModels] = useState<ModelDto[]>([]);
  const [selectedModel, setSelectedModel] = useState<ModelDto | null>(null);
  const [activeTab, setActiveTab] = useState<ActiveTab>('info');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showFileModal, setShowFileModal] = useState(false);
  const [editingModel, setEditingModel] = useState<UpdateModelRequest>({});
  const [editingFile, setEditingFile] = useState<ModelFileDto | null>(null);
  const [newModel, setNewModel] = useState<CreateModelRequest>({
    name: '',
    fullName: '',
    description: '',
    version: '',
    coverImageUrl: '',
  });
  const [newFile, setNewFile] = useState<CreateModelFileRequest>({
    fileName: '',
    fileType: 'DOCUMENT',
    fileUrl: '',
    description: '',
    accessLevel: 'PUBLIC',
    sortOrder: 0,
    isDirectory: false,
  });

  const text = {
    title: language === 'cn' ? '模式管理' : 'Model Management',
    desc: language === 'cn' ? '管理陆面模式产品，包括模式信息和关联文件。' : 'Manage land surface models and their associated files.',
    refresh: language === 'cn' ? '刷新' : 'Refresh',
    newModel: language === 'cn' ? '新建模式' : 'New Model',
    models: language === 'cn' ? '模式列表' : 'Models',
    modelInfo: language === 'cn' ? '模式信息' : 'Model Info',
    files: language === 'cn' ? '关联文件' : 'Files',
    noModel: language === 'cn' ? '暂无模式' : 'No models yet',
    noFile: language === 'cn' ? '暂无关联文件' : 'No files yet',
    saveModel: language === 'cn' ? '保存模式' : 'Save Model',
    deleteModel: language === 'cn' ? '删除模式' : 'Delete Model',
    createModel: language === 'cn' ? '创建模式' : 'Create Model',
    addFile: language === 'cn' ? '添加文件' : 'Add File',
    editFile: language === 'cn' ? '编辑文件' : 'Edit File',
    deleteFile: language === 'cn' ? '删除文件' : 'Delete File',
    name: language === 'cn' ? '模式名称' : 'Model Name',
    fullName: language === 'cn' ? '完整名称' : 'Full Name',
    description: language === 'cn' ? '描述' : 'Description',
    version: language === 'cn' ? '版本' : 'Version',
    coverImage: language === 'cn' ? '封面图片URL' : 'Cover Image URL',
    fileName: language === 'cn' ? '文件名' : 'File Name',
    fileType: language === 'cn' ? '文件类型' : 'File Type',
    fileUrl: language === 'cn' ? '文件路径' : 'File URL',
    accessLevel: language === 'cn' ? '访问级别' : 'Access Level',
    sortOrder: language === 'cn' ? '排序' : 'Sort Order',
    isDirectory: language === 'cn' ? '是否目录' : 'Is Directory',
    cancel: language === 'cn' ? '取消' : 'Cancel',
    save: language === 'cn' ? '保存' : 'Save',
    create: language === 'cn' ? '创建' : 'Create',
    loading: language === 'cn' ? '加载中...' : 'Loading...',
    deleteConfirm: language === 'cn' ? '确定要删除此模式吗？' : 'Delete this model?',
    deleteFileConfirm: language === 'cn' ? '确定要删除此文件吗？' : 'Delete this file?',
    required: language === 'cn' ? '必填' : 'Required',
  };

  const fileTypeLabels = {
    DOCUMENT: language === 'cn' ? '文档' : 'Document',
    SOURCE_CODE: language === 'cn' ? '源代码' : 'Source Code',
    DATA: language === 'cn' ? '数据' : 'Data',
  };

  const accessLevelLabels = {
    PUBLIC: language === 'cn' ? '公开' : 'Public',
    RESTRICTED: language === 'cn' ? '受限' : 'Restricted',
  };

  useEffect(() => {
    loadModels();
  }, []);

  const showSuccess = (message: string) => {
    setSuccess(message);
    setTimeout(() => setSuccess(null), 3000);
  };

  const showError = (message: string) => {
    setError(message);
  };

  const loadModels = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await adminModelService.listModels();
      setModels(data);
      if (data.length > 0 && !selectedModel) {
        selectModel(data[0]);
      }
    } catch (err: any) {
      showError(err?.message || 'Failed to load models');
    } finally {
      setLoading(false);
    }
  };

  const selectModel = async (model: ModelDto) => {
    setSelectedModel(model);
    setEditingModel({
      name: model.name,
      fullName: model.fullName || '',
      description: model.description || '',
      version: model.version || '',
      coverImageUrl: model.coverImageUrl || '',
    });
    setActiveTab('info');
  };

  const handleCreateModel = async () => {
    if (!newModel.name.trim()) {
      showError(text.required);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const created = await adminModelService.createModel(newModel);
      showSuccess(language === 'cn' ? '模式已创建' : 'Model created');
      setShowCreateModal(false);
      setNewModel({
        name: '',
        fullName: '',
        description: '',
        version: '',
        coverImageUrl: '',
      });
      await loadModels();
      if (created) selectModel(created);
    } catch (err: any) {
      showError(err?.message || 'Failed to create model');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveModel = async () => {
    if (!selectedModel || !editingModel.name?.trim()) {
      showError(text.required);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const updated = await adminModelService.updateModel(selectedModel.id, editingModel);
      showSuccess(language === 'cn' ? '模式已保存' : 'Model saved');
      await loadModels();
      selectModel(updated);
    } catch (err: any) {
      showError(err?.message || 'Failed to save model');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteModel = async () => {
    if (!selectedModel || !confirm(text.deleteConfirm)) return;
    setLoading(true);
    setError(null);
    try {
      await adminModelService.deleteModel(selectedModel.id);
      showSuccess(language === 'cn' ? '模式已删除' : 'Model deleted');
      setSelectedModel(null);
      await loadModels();
    } catch (err: any) {
      showError(err?.message || 'Failed to delete model');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateFile = async () => {
    if (!selectedModel || !newFile.fileName.trim()) {
      showError(text.required);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await adminModelService.createModelFile(selectedModel.id, newFile);
      showSuccess(language === 'cn' ? '文件已添加' : 'File added');
      setShowFileModal(false);
      setNewFile({
        fileName: '',
        fileType: 'DOCUMENT',
        fileUrl: '',
        description: '',
        accessLevel: 'PUBLIC',
        sortOrder: 0,
        isDirectory: false,
      });
      const updated = await adminModelService.getModel(selectedModel.id);
      selectModel(updated);
      setActiveTab('files');
    } catch (err: any) {
      showError(err?.message || 'Failed to add file');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteFile = async (file: ModelFileDto) => {
    if (!selectedModel || !confirm(text.deleteFileConfirm)) return;
    setLoading(true);
    setError(null);
    try {
      await adminModelService.deleteModelFile(selectedModel.id, file.id);
      showSuccess(language === 'cn' ? '文件已删除' : 'File deleted');
      const updated = await adminModelService.getModel(selectedModel.id);
      selectModel(updated);
      setActiveTab('files');
    } catch (err: any) {
      showError(err?.message || 'Failed to delete file');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={adminPageShellClass}>
      <div className={adminHeaderCardClass}>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-none bg-purple-100">
              <Box className="h-6 w-6 text-purple-700" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">{text.title}</h1>
              <p className="text-sm text-slate-500">{text.desc}</p>
            </div>
          </div>
          <div className={adminHeaderActionsClass}>
            <button onClick={loadModels} className={adminSecondaryButtonClass} disabled={loading}>
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              {text.refresh}
            </button>
            <button onClick={() => setShowCreateModal(true)} className={adminPrimaryButtonClass}>
              <Plus className="h-4 w-4" />
              {text.newModel}
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-none border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          <AlertCircle className="h-4 w-4" />
          <span>{error}</span>
          <button type="button" onClick={() => setError(null)} className="ml-auto">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {success && (
        <div className="flex items-center gap-2 rounded-none border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          <CheckCircle className="h-4 w-4" />
          <span>{success}</span>
          <button type="button" onClick={() => setSuccess(null)} className="ml-auto">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[360px_minmax(0,1fr)]">
        <section className="rounded-none border border-slate-200 bg-white">
          <div className="border-b border-slate-200 p-4">
            <h2 className="text-lg font-semibold text-slate-900">{text.models}</h2>
          </div>
          <div className="max-h-[620px] overflow-y-auto p-3">
            {loading && models.length === 0 ? (
              <div className="py-16 text-center text-sm text-slate-500">{text.loading}</div>
            ) : models.length === 0 ? (
              <div className="py-16 text-center text-sm text-slate-500">{text.noModel}</div>
            ) : (
              <div className="space-y-2">
                {models.map((model) => (
                  <button
                    key={model.id}
                    type="button"
                    onClick={() => selectModel(model)}
                    className={`w-full rounded-none border p-4 text-left transition ${
                      selectedModel?.id === model.id
                        ? 'border-purple-400 bg-purple-50'
                        : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <div className="font-semibold text-slate-900">{model.name}</div>
                    {model.fullName && (
                      <div className="mt-1 text-sm text-slate-600">{model.fullName}</div>
                    )}
                    <div className="mt-2 flex items-center gap-2 text-xs text-slate-500">
                      {model.version && (
                        <span className="rounded-none bg-slate-100 px-2 py-1">{model.version}</span>
                      )}
                      <span className="rounded-none bg-slate-100 px-2 py-1">
                        {model.files?.length || 0} {language === 'cn' ? '个文件' : 'files'}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </section>

        <section className="space-y-6">
          {selectedModel ? (
            <>
              <div className="rounded-none border border-slate-200 bg-white p-5">
                <div className="mb-5 flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-semibold text-slate-900">{text.modelInfo}</h2>
                    <p className="text-sm text-slate-500">#{selectedModel.id}</p>
                  </div>
                  <button type="button" onClick={handleDeleteModel} className={adminDangerButtonClass}>
                    <Trash2 className="h-4 w-4" />
                    {text.deleteModel}
                  </button>
                </div>

                <div className={adminSegmentClass}>
                  <button
                    onClick={() => setActiveTab('info')}
                    className={adminSegmentButton(activeTab === 'info')}
                  >
                    {text.modelInfo}
                  </button>
                  <button
                    onClick={() => setActiveTab('files')}
                    className={adminSegmentButton(activeTab === 'files')}
                  >
                    {text.files}
                  </button>
                </div>

                {activeTab === 'info' ? (
                  <div className="mt-5 space-y-4">
                    <Field label={text.name} required>
                      <input
                        value={editingModel.name || ''}
                        onChange={(e) => setEditingModel({ ...editingModel, name: e.target.value })}
                        className={inputClass}
                      />
                    </Field>
                    <Field label={text.fullName}>
                      <input
                        value={editingModel.fullName || ''}
                        onChange={(e) => setEditingModel({ ...editingModel, fullName: e.target.value })}
                        className={inputClass}
                      />
                    </Field>
                    <Field label={text.version}>
                      <input
                        value={editingModel.version || ''}
                        onChange={(e) => setEditingModel({ ...editingModel, version: e.target.value })}
                        className={inputClass}
                      />
                    </Field>
                    <Field label={text.description}>
                      <textarea
                        value={editingModel.description || ''}
                        onChange={(e) => setEditingModel({ ...editingModel, description: e.target.value })}
                        className={textareaClass}
                      />
                    </Field>
                    <Field label={text.coverImage}>
                      <input
                        value={editingModel.coverImageUrl || ''}
                        onChange={(e) => setEditingModel({ ...editingModel, coverImageUrl: e.target.value })}
                        className={inputClass}
                        placeholder="https://..."
                      />
                    </Field>
                    <div className="flex justify-end border-t border-slate-100 pt-5">
                      <button
                        type="button"
                        onClick={handleSaveModel}
                        disabled={loading}
                        className={adminPrimaryButtonClass}
                      >
                        <Save className="h-4 w-4" />
                        {text.saveModel}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="mt-5">
                    <div className="mb-4 flex items-center justify-between">
                      <span className="text-sm text-slate-600">
                        {selectedModel.files?.length || 0} {language === 'cn' ? '个文件' : 'files'}
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowFileModal(true)}
                        className={adminSecondaryButtonClass}
                      >
                        <Plus className="h-4 w-4" />
                        {text.addFile}
                      </button>
                    </div>
                    {selectedModel.files && selectedModel.files.length > 0 ? (
                      <div className="divide-y divide-slate-100 rounded-none border border-slate-200">
                        {selectedModel.files.map((file) => (
                          <div key={file.id} className="flex items-center justify-between px-4 py-3">
                            <div className="flex items-center gap-3">
                              {file.isDirectory ? (
                                <Folder className="h-5 w-5 text-amber-500" />
                              ) : (
                                <File className="h-5 w-5 text-slate-400" />
                              )}
                              <div>
                                <div className="font-medium text-slate-900">{file.fileName}</div>
                                <div className="mt-1 flex items-center gap-2 text-xs text-slate-500">
                                  <span className="rounded-none bg-slate-100 px-2 py-0.5">
                                    {fileTypeLabels[file.fileType]}
                                  </span>
                                  <span className="rounded-none bg-slate-100 px-2 py-0.5">
                                    {accessLevelLabels[file.accessLevel]}
                                  </span>
                                </div>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleDeleteFile(file)}
                              className={adminIconDangerButtonClass}
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="rounded-none border border-slate-200 px-4 py-8 text-center text-sm text-slate-500">
                        {text.noFile}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="rounded-none border border-slate-200 bg-white px-4 py-16 text-center text-sm text-slate-500">
              {text.noModel}
            </div>
          )}
        </section>
      </div>

      {/* Create Model Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-none bg-white">
            <div className="flex items-center justify-between border-b border-slate-200 p-6">
              <h3 className="text-lg font-semibold text-slate-900">{text.createModel}</h3>
              <button onClick={() => setShowCreateModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-4 p-6">
              <Field label={text.name} required>
                <input
                  value={newModel.name}
                  onChange={(e) => setNewModel({ ...newModel, name: e.target.value })}
                  className={inputClass}
                  placeholder={text.required}
                />
              </Field>
              <Field label={text.fullName}>
                <input
                  value={newModel.fullName || ''}
                  onChange={(e) => setNewModel({ ...newModel, fullName: e.target.value })}
                  className={inputClass}
                />
              </Field>
              <Field label={text.version}>
                <input
                  value={newModel.version || ''}
                  onChange={(e) => setNewModel({ ...newModel, version: e.target.value })}
                  className={inputClass}
                />
              </Field>
            </div>
            <div className="flex justify-end gap-3 border-t border-slate-200 p-6">
              <button onClick={() => setShowCreateModal(false)} className={adminSecondaryButtonClass}>
                {text.cancel}
              </button>
              <button
                onClick={handleCreateModel}
                disabled={loading || !newModel.name.trim()}
                className={adminPrimaryButtonClass}
              >
                {text.create}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add File Modal */}
      {showFileModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-none bg-white">
            <div className="flex items-center justify-between border-b border-slate-200 p-6">
              <h3 className="text-lg font-semibold text-slate-900">{text.addFile}</h3>
              <button onClick={() => setShowFileModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-4 p-6">
              <Field label={text.fileName} required>
                <input
                  value={newFile.fileName}
                  onChange={(e) => setNewFile({ ...newFile, fileName: e.target.value })}
                  className={inputClass}
                  placeholder={text.required}
                />
              </Field>
              <Field label={text.fileType}>
                <select
                  value={newFile.fileType}
                  onChange={(e) => setNewFile({ ...newFile, fileType: e.target.value as any })}
                  className={inputClass}
                >
                  <option value="DOCUMENT">{fileTypeLabels.DOCUMENT}</option>
                  <option value="SOURCE_CODE">{fileTypeLabels.SOURCE_CODE}</option>
                  <option value="DATA">{fileTypeLabels.DATA}</option>
                </select>
              </Field>
              <Field label={text.fileUrl}>
                <input
                  value={newFile.fileUrl || ''}
                  onChange={(e) => setNewFile({ ...newFile, fileUrl: e.target.value })}
                  className={inputClass}
                />
              </Field>
              <Field label={text.accessLevel}>
                <select
                  value={newFile.accessLevel}
                  onChange={(e) => setNewFile({ ...newFile, accessLevel: e.target.value as any })}
                  className={inputClass}
                >
                  <option value="PUBLIC">{accessLevelLabels.PUBLIC}</option>
                  <option value="RESTRICTED">{accessLevelLabels.RESTRICTED}</option>
                </select>
              </Field>
              <label className="flex items-center gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={newFile.isDirectory || false}
                  onChange={(e) => setNewFile({ ...newFile, isDirectory: e.target.checked })}
                  className="h-4 w-4 accent-blue-600"
                />
                {text.isDirectory}
              </label>
            </div>
            <div className="flex justify-end gap-3 border-t border-slate-200 p-6">
              <button onClick={() => setShowFileModal(false)} className={adminSecondaryButtonClass}>
                {text.cancel}
              </button>
              <button
                onClick={handleCreateFile}
                disabled={loading || !newFile.fileName.trim()}
                className={adminPrimaryButtonClass}
              >
                {text.create}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const Field = ({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) => (
  <label className="block">
    <span className="mb-1.5 block text-sm font-semibold text-slate-700">
      {label}
      {required ? <span className="text-rose-600"> *</span> : null}
    </span>
    {children}
  </label>
);
