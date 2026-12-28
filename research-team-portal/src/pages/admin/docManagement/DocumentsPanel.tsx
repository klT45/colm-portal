import { useEffect, useState } from 'react';
import { Edit3, FileText, Folder, Plus, Trash2 } from 'lucide-react';
import { useLanguage } from '../../../contexts/LanguageContext';
import { adminDocService } from '../../../services/adminDocService';
import type { CreateDocRequest, DocDto, DocTypeDto, UpdateDocRequest } from '../../../types/documents';
import type { UploadedMedia } from '../../../services/adminMediaService';
import { FileUploadField } from '../pageManagement/SharedEditors';
import { ConfirmDialog } from '../../../components/admin/ConfirmDialog';
import { TableState } from '../../../components/admin/TableState';
import { ModalShell } from '../../../components/admin/ModalShell';
import { adminIconButtonClass, adminIconDangerButtonClass, adminPrimaryButtonClass, adminSecondaryButtonClass } from '../adminUi';
import { docLabels } from './labels';
import { PanelNotice, usePanelNotice } from './PanelNotice';

interface DocumentsPanelProps {
  typeId: number | null;
  onSelectType: (id: number | null) => void;
}

export function DocumentsPanel({ typeId, onSelectType }: DocumentsPanelProps) {
  const { language } = useLanguage();
  const labels = docLabels[language];
  const { notice, showError, showMessage, dismiss } = usePanelNotice();
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [docTypes, setDocTypes] = useState<DocTypeDto[]>([]);
  const [newDocTypeName, setNewDocTypeName] = useState('');
  const [showDocTypeModal, setShowDocTypeModal] = useState(false);

  const [docs, setDocs] = useState<DocDto[]>([]);
  const [selectedDoc, setSelectedDoc] = useState<DocDto | null>(null);
  const [editingDoc, setEditingDoc] = useState<UpdateDocRequest>({});
  const [showDocModal, setShowDocModal] = useState(false);
  const [showDocDeleteConfirm, setShowDocDeleteConfirm] = useState<number | null>(null);

  const selectedDocType = docTypes.find((type) => type.id === typeId) ?? docTypes[0];

  useEffect(() => {
    let cancelled = false;
    Promise.all([adminDocService.getAllDocTypes(), adminDocService.getAllDocs()])
      .then(([types, documents]) => {
        if (cancelled) return;
        setDocTypes(types);
        setDocs(documents);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, []);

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

  const handleCreateDocType = async () => {
    if (!newDocTypeName.trim()) return showError('requiredFields');
    try {
      const created = await adminDocService.createDocType(newDocTypeName.trim());
      setDocTypes([...docTypes, created]);
      setNewDocTypeName('');
      setShowDocTypeModal(false);
      showMessage('typeCreatedSuccessfully');
    } catch {
      showError('failedToCreateType');
    }
  };

  const handleDeleteDocType = async (id: number) => {
    try {
      await adminDocService.deleteDocType(id);
      setDocTypes(docTypes.filter((item) => item.id !== id));
      if (selectedDocType?.id === id) {
        onSelectType(null);
      }
      showMessage('typeDeletedSuccessfully');
    } catch {
      showError('failedToDeleteType');
    }
  };

  const handleCreateDoc = async () => {
    if (!editingDoc.docName || !editingDoc.downloadUrl || !editingDoc.fileType || !editingDoc.typeId) {
      showError('requiredFields');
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
      showMessage('documentCreatedSuccessfully');
    } catch {
      showError('failedToCreateDocument');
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
      showMessage('documentUpdatedSuccessfully');
    } catch {
      showError('failedToUpdateDocument');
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
      showMessage('documentDeletedSuccessfully');
    } catch {
      showError('failedToDeleteDocument');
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

  if (loading || failed) {
    return <TableState className={`border border-slate-200 bg-white p-12 text-center ${failed ? 'text-red-600' : 'text-slate-500'}`}>
      {failed ? labels.loadFailed : labels.loading}
    </TableState>;
  }

  return (
    <>
      {notice && <PanelNotice notice={notice} onDismiss={dismiss} />}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
        <div className="rounded-none border border-slate-200 bg-white p-4">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-semibold text-slate-900">
              <Folder size={16} className="text-blue-500" />
              {labels.docTypes}
            </h2>
            <button
              onClick={() => setShowDocTypeModal(true)}
              className={adminPrimaryButtonClass}
              title={labels.addType}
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
                onClick={() => onSelectType(type.id)}
              >
                <span className="truncate text-sm font-medium">{type.typeName}</span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    if (confirm(labels.deleteTypePrompt)) {
                      handleDeleteDocType(type.id);
                    }
                  }}
                  className={adminIconDangerButtonClass}
                  aria-label={`${labels.delete} ${type.typeName}`}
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
              {labels.documentList}
              {selectedDocType && (
                <span className="text-sm font-normal text-slate-500">- {selectedDocType.typeName}</span>
              )}
            </h2>
            <button onClick={openNewDocModal} className={adminPrimaryButtonClass}>
              <Plus size={16} />
              {labels.addDocument}
            </button>
          </div>

          {filteredDocs.length === 0 ? (
            <TableState className="py-8 text-center text-slate-500">
              {labels.noDocuments}
            </TableState>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200">
                    <th className="px-3 py-2 text-left font-medium text-slate-600">
                      {labels.name}
                    </th>
                    <th className="px-3 py-2 text-left font-medium text-slate-600">
                      {labels.type}
                    </th>
                    <th className="px-3 py-2 text-left font-medium text-slate-600">
                      {labels.fileType}
                    </th>
                    <th className="px-3 py-2 text-left font-medium text-slate-600">
                      {labels.downloadUrl}
                    </th>
                    <th className="px-3 py-2 text-right font-medium text-slate-600">
                      {labels.actions}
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
                            title={labels.edit}
                          >
                            <Edit3 size={14} />
                          </button>
                          <button
                            onClick={() => setShowDocDeleteConfirm(doc.id)}
                            className={adminIconDangerButtonClass}
                            title={labels.delete}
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

      {showDocTypeModal && (
        <ModalShell
          closeLabel={labels.close}
          title={labels.addDocumentType}
          onClose={() => setShowDocTypeModal(false)}
          maxWidthClass="max-w-md"
          footer={
            <>
              <button onClick={() => setShowDocTypeModal(false)} className={adminSecondaryButtonClass}>
                {labels.cancel}
              </button>
              <button onClick={handleCreateDocType} className={adminPrimaryButtonClass}>
                {labels.create}
              </button>
            </>
          }
        >
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              {labels.typeName}
            </label>
            <input
              type="text"
              value={newDocTypeName}
              onChange={(e) => setNewDocTypeName(e.target.value)}
              className="w-full rounded-none border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder={labels.typePlaceholder}
            />
          </div>
        </ModalShell>
      )}

      {showDocModal && (
        <ModalShell
          closeLabel={labels.close}
          title={selectedDoc ? labels.editDocument : labels.addDocument}
          onClose={() => setShowDocModal(false)}
          footer={
            <>
              <button onClick={() => setShowDocModal(false)} className={adminSecondaryButtonClass}>
                {labels.cancel}
              </button>
              <button onClick={selectedDoc ? handleUpdateDoc : handleCreateDoc} className={adminPrimaryButtonClass}>
                {selectedDoc ? labels.save : labels.create}
              </button>
            </>
          }
        >
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              {labels.documentNameRequired}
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
              {labels.downloadUrlRequired}
            </label>
            <FileUploadField
              value={editingDoc.downloadUrl || ''}
              onChange={applyDocUpload}
              uploadScope="documents"
              placeholder="data/wendang/xxx.pdf; /uploads/files/documents/..."
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              {labels.fileTypeRequired}
            </label>
            <select
              value={editingDoc.fileType || ''}
              onChange={(e) => setEditingDoc({ ...editingDoc, fileType: e.target.value })}
              className="w-full rounded-none border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">{labels.select}</option>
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
              {labels.documentTypeRequired}
            </label>
            <select
              value={editingDoc.typeId || ''}
              onChange={(e) => setEditingDoc({ ...editingDoc, typeId: parseInt(e.target.value, 10) })}
              className="w-full rounded-none border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">{labels.select}</option>
              {docTypes.map((type) => (
                <option key={type.id} value={type.id}>
                  {type.typeName}
                </option>
              ))}
            </select>
          </div>
        </ModalShell>
      )}

      {showDocDeleteConfirm !== null && (
        <ConfirmDialog
          title={labels.confirmDelete}
          message={labels.deleteDocumentPrompt}
          cancelText={labels.cancel}
          confirmText={labels.delete}
          onCancel={() => setShowDocDeleteConfirm(null)}
          onConfirm={() => handleDeleteDoc(showDocDeleteConfirm)}
        />
      )}
    </>
  );
}
