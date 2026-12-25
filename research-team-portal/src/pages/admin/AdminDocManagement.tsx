import React, { useEffect, useState } from 'react';
import { useLanguage } from '../../contexts/LanguageContext';
import {
  adminDocService,
  CreateDocRequest,
  CreateSoftwareRequest,
  DocDto,
  DocTypeDto,
  SoftwareDto,
  UpdateDocRequest,
  UpdateSoftwareRequest,
} from '../../services/adminDocService';
import { UploadedMedia } from '../../services/adminMediaService';
import { FileUploadField } from './pageManagement/SharedEditors';
import {
  AlertCircle,
  CheckCircle,
  Edit3,
  FileText,
  Folder,
  Monitor,
  Package,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import {
  adminDangerButtonClass,
  adminHeaderCardClass,
  adminIconButtonClass,
  adminIconDangerButtonClass,
  adminPageShellClass,
  adminPrimaryButtonClass,
  adminSecondaryButtonClass,
  adminSegmentButton,
  adminSegmentClass,
} from './adminUi';

export const AdminDocManagement: React.FC = () => {
  const { language } = useLanguage();

  const [activeTab, setActiveTab] = useState<'docs' | 'software'>('docs');
  const [docTypes, setDocTypes] = useState<DocTypeDto[]>([]);
  const [selectedDocType, setSelectedDocType] = useState<DocTypeDto | null>(null);
  const [newDocTypeName, setNewDocTypeName] = useState('');
  const [showDocTypeModal, setShowDocTypeModal] = useState(false);

  const [docs, setDocs] = useState<DocDto[]>([]);
  const [selectedDoc, setSelectedDoc] = useState<DocDto | null>(null);
  const [editingDoc, setEditingDoc] = useState<UpdateDocRequest>({});
  const [showDocModal, setShowDocModal] = useState(false);
  const [showDocDeleteConfirm, setShowDocDeleteConfirm] = useState<number | null>(null);

  const [softwareList, setSoftwareList] = useState<SoftwareDto[]>([]);
  const [selectedSoftware, setSelectedSoftware] = useState<SoftwareDto | null>(null);
  const [editingSoftware, setEditingSoftware] = useState<UpdateSoftwareRequest>({});
  const [showSoftwareModal, setShowSoftwareModal] = useState(false);
  const [showSoftwareDeleteConfirm, setShowSoftwareDeleteConfirm] = useState<number | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const inferExtension = (value?: string) => {
    if (!value) return '';
    const cleanValue = value.split('?')[0];
    const match = cleanValue.match(/\.([a-z0-9]+)$/i);
    return match?.[1]?.toLowerCase() || '';
  };

  const applyDocUpload = (value: string, uploaded?: UploadedMedia) => {
    const extension = (uploaded?.extension || inferExtension(value)).toLowerCase();
    setEditingDoc((prev) => ({
      ...prev,
      downloadUrl: value,
      docName: prev.docName || uploaded?.filename || prev.docName,
      fileType: prev.fileType || extension || prev.fileType,
    }));
  };

  const applySoftwareUpload = (value: string, uploaded?: UploadedMedia) => {
    setEditingSoftware((prev) => ({
      ...prev,
      downloadUrl: value,
      softwareName: prev.softwareName || uploaded?.filename || prev.softwareName,
    }));
  };

  const showMessage = (message: string) => {
    setSuccess(message);
    setTimeout(() => setSuccess(null), 3000);
  };

  const showError = (message: string) => {
    setError(message);
    setTimeout(() => setError(null), 3000);
  };

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [typesData, docsData, softwareData] = await Promise.all([
        adminDocService.getAllDocTypes(),
        adminDocService.getAllDocs(),
        adminDocService.getAllSoftware(),
      ]);
      setDocTypes(typesData);
      setDocs(docsData);
      setSoftwareList(softwareData);
      if (typesData.length > 0 && !selectedDocType) {
        setSelectedDocType(typesData[0]);
      }
    } catch (err) {
      console.error(err);
      showError(language === 'cn' ? '获取数据失败' : 'Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateDocType = async () => {
    if (!newDocTypeName.trim()) return;
    try {
      const created = await adminDocService.createDocType(newDocTypeName.trim());
      setDocTypes([...docTypes, created]);
      setNewDocTypeName('');
      setShowDocTypeModal(false);
      showMessage(language === 'cn' ? '类型创建成功' : 'Type created successfully');
    } catch (err) {
      console.error(err);
      showError(language === 'cn' ? '类型创建失败' : 'Failed to create type');
    }
  };

  const handleDeleteDocType = async (id: number) => {
    try {
      await adminDocService.deleteDocType(id);
      setDocTypes(docTypes.filter((item) => item.id !== id));
      if (selectedDocType?.id === id) {
        setSelectedDocType(docTypes.find((item) => item.id !== id) || null);
      }
      showMessage(language === 'cn' ? '类型删除成功' : 'Type deleted successfully');
    } catch (err) {
      console.error(err);
      showError(language === 'cn' ? '类型删除失败' : 'Failed to delete type');
    }
  };

  const handleCreateDoc = async () => {
    if (!editingDoc.docName || !editingDoc.downloadUrl || !editingDoc.fileType || !editingDoc.typeId) {
      showError(language === 'cn' ? '请填写必填字段' : 'Please fill in required fields');
      return;
    }
    try {
      const payload: CreateDocRequest = {
        docName: editingDoc.docName,
        downloadUrl: editingDoc.downloadUrl,
        fileType: editingDoc.fileType,
        typeId: editingDoc.typeId,
      };
      const created = await adminDocService.createDoc(payload);
      setDocs([...docs, created]);
      setShowDocModal(false);
      setEditingDoc({});
      showMessage(language === 'cn' ? '文档创建成功' : 'Document created successfully');
    } catch (err) {
      console.error(err);
      showError(language === 'cn' ? '文档创建失败' : 'Failed to create document');
    }
  };

  const handleUpdateDoc = async () => {
    if (!selectedDoc) return;
    try {
      const updated = await adminDocService.updateDoc(selectedDoc.id, editingDoc);
      setDocs(docs.map((item) => (item.id === updated.id ? updated : item)));
      setSelectedDoc(updated);
      setShowDocModal(false);
      setEditingDoc({});
      showMessage(language === 'cn' ? '文档更新成功' : 'Document updated successfully');
    } catch (err) {
      console.error(err);
      showError(language === 'cn' ? '文档更新失败' : 'Failed to update document');
    }
  };

  const handleDeleteDoc = async (id: number) => {
    try {
      await adminDocService.deleteDoc(id);
      setDocs(docs.filter((item) => item.id !== id));
      if (selectedDoc?.id === id) {
        setSelectedDoc(null);
      }
      setShowDocDeleteConfirm(null);
      showMessage(language === 'cn' ? '文档删除成功' : 'Document deleted successfully');
    } catch (err) {
      console.error(err);
      showError(language === 'cn' ? '文档删除失败' : 'Failed to delete document');
    }
  };

  const openEditDocModal = (doc: DocDto) => {
    setSelectedDoc(doc);
    setEditingDoc({
      docName: doc.docName,
      downloadUrl: doc.downloadUrl,
      fileType: doc.fileType,
      typeId: doc.typeId,
    });
    setShowDocModal(true);
  };

  const openNewDocModal = () => {
    setSelectedDoc(null);
    setEditingDoc({ typeId: selectedDocType?.id });
    setShowDocModal(true);
  };

  const handleCreateSoftware = async () => {
    if (!editingSoftware.softwareName || !editingSoftware.downloadUrl) {
      showError(language === 'cn' ? '请填写必填字段' : 'Please fill in required fields');
      return;
    }
    try {
      const payload: CreateSoftwareRequest = {
        softwareName: editingSoftware.softwareName,
        downloadUrl: editingSoftware.downloadUrl,
        description: editingSoftware.description,
      };
      const created = await adminDocService.createSoftware(payload);
      setSoftwareList([...softwareList, created]);
      setShowSoftwareModal(false);
      setEditingSoftware({});
      showMessage(language === 'cn' ? '软件创建成功' : 'Software created successfully');
    } catch (err) {
      console.error(err);
      showError(language === 'cn' ? '软件创建失败' : 'Failed to create software');
    }
  };

  const handleUpdateSoftware = async () => {
    if (!selectedSoftware) return;
    try {
      const updated = await adminDocService.updateSoftware(selectedSoftware.id, editingSoftware);
      setSoftwareList(softwareList.map((item) => (item.id === updated.id ? updated : item)));
      setSelectedSoftware(updated);
      setShowSoftwareModal(false);
      setEditingSoftware({});
      showMessage(language === 'cn' ? '软件更新成功' : 'Software updated successfully');
    } catch (err) {
      console.error(err);
      showError(language === 'cn' ? '软件更新失败' : 'Failed to update software');
    }
  };

  const handleDeleteSoftware = async (id: number) => {
    try {
      await adminDocService.deleteSoftware(id);
      setSoftwareList(softwareList.filter((item) => item.id !== id));
      if (selectedSoftware?.id === id) {
        setSelectedSoftware(null);
      }
      setShowSoftwareDeleteConfirm(null);
      showMessage(language === 'cn' ? '软件删除成功' : 'Software deleted successfully');
    } catch (err) {
      console.error(err);
      showError(language === 'cn' ? '软件删除失败' : 'Failed to delete software');
    }
  };

  const openEditSoftwareModal = (software: SoftwareDto) => {
    setSelectedSoftware(software);
    setEditingSoftware({
      softwareName: software.softwareName,
      downloadUrl: software.downloadUrl,
      description: software.description,
    });
    setShowSoftwareModal(true);
  };

  const openNewSoftwareModal = () => {
    setSelectedSoftware(null);
    setEditingSoftware({});
    setShowSoftwareModal(true);
  };

  const filteredDocs = selectedDocType ? docs.filter((item) => item.typeId === selectedDocType.id) : docs;

  const getFileIcon = (filename: string) => {
    const ext = filename.split('.').pop()?.toLowerCase();
    switch (ext) {
      case 'pdf':
        return <FileText size={16} className="text-red-500" />;
      case 'ppt':
      case 'pptx':
        return <FileText size={16} className="text-orange-500" />;
      default:
        return <FileText size={16} className="text-slate-500" />;
    }
  };

  const getSoftwareIcon = (filename: string) => {
    const ext = filename.split('.').pop()?.toLowerCase();
    switch (ext) {
      case 'exe':
        return <Monitor size={16} className="text-blue-500" />;
      case 'tar':
      case 'gz':
      case 'zip':
        return <Package size={16} className="text-purple-500" />;
      default:
        return <FileText size={16} className="text-slate-500" />;
    }
  };

  return (
    <div className={adminPageShellClass}>
      <div className={adminHeaderCardClass}>
        <h1 className="mb-4 text-2xl font-bold text-slate-900">
          {language === 'cn' ? '文档资料管理' : 'Document Management'}
        </h1>

        <div className={adminSegmentClass}>
          <button onClick={() => setActiveTab('docs')} className={adminSegmentButton(activeTab === 'docs')}>
            {language === 'cn' ? '文档资料' : 'Documents'}
          </button>
          <button
            onClick={() => setActiveTab('software')}
            className={adminSegmentButton(activeTab === 'software')}
          >
            {language === 'cn' ? '软件资料' : 'Software'}
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-none border border-red-200 bg-red-50 px-4 py-3 text-red-700">
          <AlertCircle size={18} />
          {error}
          <button onClick={() => setError(null)} className={`ml-auto ${adminIconButtonClass}`}>
            <X size={16} />
          </button>
        </div>
      )}

      {success && (
        <div className="flex items-center gap-2 rounded-none border border-emerald-200 bg-emerald-50 px-4 py-3 text-emerald-700">
          <CheckCircle size={18} />
          {success}
          <button onClick={() => setSuccess(null)} className={`ml-auto ${adminIconButtonClass}`}>
            <X size={16} />
          </button>
        </div>
      )}

      {loading ? (
        <div className="rounded-none border border-slate-200 bg-white p-12 text-center text-slate-500">
          {language === 'cn' ? '加载中...' : 'Loading...'}
        </div>
      ) : activeTab === 'docs' ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
          <div className="rounded-none border border-slate-200 bg-white p-4">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-semibold text-slate-900">
                <Folder size={16} className="text-blue-500" />
                {language === 'cn' ? '文档类型' : 'Doc Types'}
              </h2>
              <button
                onClick={() => setShowDocTypeModal(true)}
                className={adminPrimaryButtonClass}
                title={language === 'cn' ? '添加类型' : 'Add Type'}
              >
                <Plus size={16} />
              </button>
            </div>
            <div className="space-y-2">
              {docTypes.map((type) => (
                <div
                  key={type.id}
                  className={`flex cursor-pointer items-center justify-between rounded-none p-2 transition-colors ${
                    selectedDocType?.id === type.id ? 'bg-blue-50 text-blue-700' : 'hover:bg-slate-50'
                  }`}
                  onClick={() => setSelectedDocType(type)}
                >
                  <span className="truncate text-sm font-medium">{type.typeName}</span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (confirm(language === 'cn' ? '确定删除这个类型吗？' : 'Delete this type?')) {
                        handleDeleteDocType(type.id);
                      }
                    }}
                    className={adminIconDangerButtonClass}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-none border border-slate-200 bg-white p-4 lg:col-span-3">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-semibold text-slate-900">
                <FileText size={16} className="text-blue-500" />
                {language === 'cn' ? '文档列表' : 'Document List'}
                {selectedDocType && (
                  <span className="text-sm font-normal text-slate-500">- {selectedDocType.typeName}</span>
                )}
              </h2>
              <button onClick={openNewDocModal} className={adminPrimaryButtonClass}>
                <Plus size={16} />
                {language === 'cn' ? '添加文档' : 'Add Document'}
              </button>
            </div>

            {filteredDocs.length === 0 ? (
              <div className="py-8 text-center text-slate-500">
                {language === 'cn' ? '暂无文档' : 'No documents'}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-200">
                      <th className="px-3 py-2 text-left font-medium text-slate-600">
                        {language === 'cn' ? '名称' : 'Name'}
                      </th>
                      <th className="px-3 py-2 text-left font-medium text-slate-600">
                        {language === 'cn' ? '类型' : 'Type'}
                      </th>
                      <th className="px-3 py-2 text-left font-medium text-slate-600">
                        {language === 'cn' ? '文件格式' : 'File Type'}
                      </th>
                      <th className="px-3 py-2 text-left font-medium text-slate-600">
                        {language === 'cn' ? '下载地址' : 'Download URL'}
                      </th>
                      <th className="px-3 py-2 text-right font-medium text-slate-600">
                        {language === 'cn' ? '操作' : 'Actions'}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredDocs.map((doc) => (
                      <tr key={doc.id} className="border-b border-slate-100 hover:bg-slate-50">
                        <td className="px-3 py-2">
                          <div className="flex items-center gap-2">
                            {getFileIcon(doc.fileType)}
                            <span className="max-w-[200px] truncate">{doc.docName}</span>
                          </div>
                        </td>
                        <td className="px-3 py-2 text-slate-500">{doc.typeName}</td>
                        <td className="px-3 py-2 uppercase text-slate-500">{doc.fileType}</td>
                        <td className="max-w-[200px] truncate px-3 py-2 text-slate-500">{doc.downloadUrl}</td>
                        <td className="px-3 py-2 text-right">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              onClick={() => openEditDocModal(doc)}
                              className={adminIconButtonClass}
                              title={language === 'cn' ? '编辑' : 'Edit'}
                            >
                              <Edit3 size={14} />
                            </button>
                            <button
                              onClick={() => setShowDocDeleteConfirm(doc.id)}
                              className={adminIconDangerButtonClass}
                              title={language === 'cn' ? '删除' : 'Delete'}
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="rounded-none border border-slate-200 bg-white p-4">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-semibold text-slate-900">
              <Monitor size={16} className="text-blue-500" />
              {language === 'cn' ? '软件列表' : 'Software List'}
            </h2>
            <button onClick={openNewSoftwareModal} className={adminPrimaryButtonClass}>
              <Plus size={16} />
              {language === 'cn' ? '添加软件' : 'Add Software'}
            </button>
          </div>

          {softwareList.length === 0 ? (
            <div className="py-8 text-center text-slate-500">
              {language === 'cn' ? '暂无软件' : 'No software'}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200">
                    <th className="px-3 py-2 text-left font-medium text-slate-600">
                      {language === 'cn' ? '名称' : 'Name'}
                    </th>
                    <th className="px-3 py-2 text-left font-medium text-slate-600">
                      {language === 'cn' ? '下载地址' : 'Download URL'}
                    </th>
                    <th className="px-3 py-2 text-left font-medium text-slate-600">
                      {language === 'cn' ? '描述' : 'Description'}
                    </th>
                    <th className="px-3 py-2 text-right font-medium text-slate-600">
                      {language === 'cn' ? '操作' : 'Actions'}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {softwareList.map((software) => (
                    <tr key={software.id} className="border-b border-slate-100 hover:bg-slate-50">
                      <td className="px-3 py-2">
                        <div className="flex items-center gap-2">
                          {getSoftwareIcon(software.softwareName)}
                          <span className="max-w-[200px] truncate">{software.softwareName}</span>
                        </div>
                      </td>
                      <td className="max-w-[250px] truncate px-3 py-2 text-slate-500">{software.downloadUrl}</td>
                      <td className="max-w-[200px] truncate px-3 py-2 text-slate-500">{software.description || '-'}</td>
                      <td className="px-3 py-2 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => openEditSoftwareModal(software)}
                            className={adminIconButtonClass}
                            title={language === 'cn' ? '编辑' : 'Edit'}
                          >
                            <Edit3 size={14} />
                          </button>
                          <button
                            onClick={() => setShowSoftwareDeleteConfirm(software.id)}
                            className={adminIconDangerButtonClass}
                            title={language === 'cn' ? '删除' : 'Delete'}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {showDocTypeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="w-full max-w-md rounded-none bg-white p-6">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-slate-900">
                {language === 'cn' ? '添加文档类型' : 'Add Document Type'}
              </h3>
              <button onClick={() => setShowDocTypeModal(false)} className="text-slate-400 hover:text-slate-600">
                <X size={20} />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  {language === 'cn' ? '类型名称' : 'Type Name'}
                </label>
                <input
                  type="text"
                  value={newDocTypeName}
                  onChange={(e) => setNewDocTypeName(e.target.value)}
                  className="w-full rounded-none border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder={language === 'cn' ? '例如：AtmosPhy、NCL' : 'e.g. AtmosPhy, NCL'}
                />
              </div>
              <div className="flex justify-end gap-3">
                <button onClick={() => setShowDocTypeModal(false)} className={adminSecondaryButtonClass}>
                  {language === 'cn' ? '取消' : 'Cancel'}
                </button>
                <button onClick={handleCreateDocType} className={adminPrimaryButtonClass}>
                  {language === 'cn' ? '创建' : 'Create'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showDocModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="w-full max-w-lg rounded-none bg-white p-6">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-slate-900">
                {selectedDoc
                  ? language === 'cn'
                    ? '编辑文档'
                    : 'Edit Document'
                  : language === 'cn'
                    ? '添加文档'
                    : 'Add Document'}
              </h3>
              <button onClick={() => setShowDocModal(false)} className="text-slate-400 hover:text-slate-600">
                <X size={20} />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  {language === 'cn' ? '资料名称 *' : 'Document Name *'}
                </label>
                <input
                  type="text"
                  value={editingDoc.docName || ''}
                  onChange={(e) => setEditingDoc({ ...editingDoc, docName: e.target.value })}
                  className="w-full rounded-none border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  {language === 'cn' ? '下载地址 *' : 'Download URL *'}
                </label>
                <FileUploadField
                  value={editingDoc.downloadUrl || ''}
                  onChange={applyDocUpload}
                  uploadScope="documents"
                  placeholder="data/wendang/xxx.pdf or /uploads/files/documents/..."
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  {language === 'cn' ? '文件格式 *' : 'File Type *'}
                </label>
                <select
                  value={editingDoc.fileType || ''}
                  onChange={(e) => setEditingDoc({ ...editingDoc, fileType: e.target.value })}
                  className="w-full rounded-none border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">{language === 'cn' ? '请选择' : 'Select'}</option>
                  <option value="pdf">PDF</option>
                  <option value="ppt">PPT</option>
                  <option value="pptx">PPTX</option>
                  <option value="doc">DOC</option>
                  <option value="docx">DOCX</option>
                  <option value="xls">XLS</option>
                  <option value="xlsx">XLSX</option>
                  <option value="zip">ZIP</option>
                  <option value="txt">TXT</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  {language === 'cn' ? '文档类型 *' : 'Document Type *'}
                </label>
                <select
                  value={editingDoc.typeId || ''}
                  onChange={(e) => setEditingDoc({ ...editingDoc, typeId: parseInt(e.target.value, 10) })}
                  className="w-full rounded-none border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">{language === 'cn' ? '请选择' : 'Select'}</option>
                  {docTypes.map((type) => (
                    <option key={type.id} value={type.id}>
                      {type.typeName}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex justify-end gap-3">
                <button onClick={() => setShowDocModal(false)} className={adminSecondaryButtonClass}>
                  {language === 'cn' ? '取消' : 'Cancel'}
                </button>
                <button onClick={selectedDoc ? handleUpdateDoc : handleCreateDoc} className={adminPrimaryButtonClass}>
                  {selectedDoc ? (language === 'cn' ? '保存' : 'Save') : language === 'cn' ? '创建' : 'Create'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showDocDeleteConfirm !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="w-full max-w-sm rounded-none bg-white p-6">
            <h3 className="mb-2 text-lg font-semibold text-slate-900">
              {language === 'cn' ? '确认删除' : 'Confirm Delete'}
            </h3>
            <p className="mb-4 text-slate-600">
              {language === 'cn'
                ? '确定要删除这条文档吗？该操作不可撤销。'
                : 'Are you sure you want to delete this document? This action cannot be undone.'}
            </p>
            <div className="flex justify-end gap-3">
              <button onClick={() => setShowDocDeleteConfirm(null)} className={adminSecondaryButtonClass}>
                {language === 'cn' ? '取消' : 'Cancel'}
              </button>
              <button onClick={() => handleDeleteDoc(showDocDeleteConfirm)} className={adminDangerButtonClass}>
                {language === 'cn' ? '删除' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      {showSoftwareModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="w-full max-w-lg rounded-none bg-white p-6">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-slate-900">
                {selectedSoftware
                  ? language === 'cn'
                    ? '编辑软件'
                    : 'Edit Software'
                  : language === 'cn'
                    ? '添加软件'
                    : 'Add Software'}
              </h3>
              <button onClick={() => setShowSoftwareModal(false)} className="text-slate-400 hover:text-slate-600">
                <X size={20} />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  {language === 'cn' ? '软件名称 *' : 'Software Name *'}
                </label>
                <input
                  type="text"
                  value={editingSoftware.softwareName || ''}
                  onChange={(e) => setEditingSoftware({ ...editingSoftware, softwareName: e.target.value })}
                  className="w-full rounded-none border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  {language === 'cn' ? '下载地址 *' : 'Download URL *'}
                </label>
                <FileUploadField
                  value={editingSoftware.downloadUrl || ''}
                  onChange={applySoftwareUpload}
                  uploadScope="software"
                  placeholder="data/software/xxx.exe or /uploads/files/software/..."
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  {language === 'cn' ? '软件描述' : 'Description'}
                </label>
                <textarea
                  value={editingSoftware.description || ''}
                  onChange={(e) => setEditingSoftware({ ...editingSoftware, description: e.target.value })}
                  className="w-full rounded-none border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows={3}
                />
              </div>
              <div className="flex justify-end gap-3">
                <button onClick={() => setShowSoftwareModal(false)} className={adminSecondaryButtonClass}>
                  {language === 'cn' ? '取消' : 'Cancel'}
                </button>
                <button
                  onClick={selectedSoftware ? handleUpdateSoftware : handleCreateSoftware}
                  className={adminPrimaryButtonClass}
                >
                  {selectedSoftware ? (language === 'cn' ? '保存' : 'Save') : language === 'cn' ? '创建' : 'Create'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showSoftwareDeleteConfirm !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="w-full max-w-sm rounded-none bg-white p-6">
            <h3 className="mb-2 text-lg font-semibold text-slate-900">
              {language === 'cn' ? '确认删除' : 'Confirm Delete'}
            </h3>
            <p className="mb-4 text-slate-600">
              {language === 'cn'
                ? '确定要删除这条软件记录吗？该操作不可撤销。'
                : 'Are you sure you want to delete this software? This action cannot be undone.'}
            </p>
            <div className="flex justify-end gap-3">
              <button onClick={() => setShowSoftwareDeleteConfirm(null)} className={adminSecondaryButtonClass}>
                {language === 'cn' ? '取消' : 'Cancel'}
              </button>
              <button
                onClick={() => handleDeleteSoftware(showSoftwareDeleteConfirm)}
                className={adminDangerButtonClass}
              >
                {language === 'cn' ? '删除' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
