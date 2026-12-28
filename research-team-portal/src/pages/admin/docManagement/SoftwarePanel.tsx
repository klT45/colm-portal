import { useEffect, useState } from 'react';
import { Edit3, FileText, Monitor, Package, Plus, Trash2 } from 'lucide-react';
import { useLanguage } from '../../../contexts/LanguageContext';
import { adminDocService } from '../../../services/adminDocService';
import type { CreateSoftwareRequest, SoftwareDto, UpdateSoftwareRequest } from '../../../types/documents';
import type { UploadedMedia } from '../../../services/adminMediaService';
import { FileUploadField } from '../pageManagement/SharedEditors';
import { ConfirmDialog } from '../../../components/admin/ConfirmDialog';
import { TableState } from '../../../components/admin/TableState';
import { ModalShell } from '../../../components/admin/ModalShell';
import { adminIconButtonClass, adminIconDangerButtonClass, adminPrimaryButtonClass, adminSecondaryButtonClass } from '../adminUi';
import { docLabels } from './labels';
import { PanelNotice, usePanelNotice } from './PanelNotice';

export function SoftwarePanel() {
  const { language } = useLanguage();
  const labels = docLabels[language];
  const { notice, showError, showMessage, dismiss } = usePanelNotice();
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [softwareList, setSoftwareList] = useState<SoftwareDto[]>([]);
  const [selectedSoftware, setSelectedSoftware] = useState<SoftwareDto | null>(null);
  const [editingSoftware, setEditingSoftware] = useState<UpdateSoftwareRequest>({});
  const [showSoftwareModal, setShowSoftwareModal] = useState(false);
  const [showSoftwareDeleteConfirm, setShowSoftwareDeleteConfirm] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    adminDocService.getAllSoftware()
      .then((items) => {
        if (!cancelled) setSoftwareList(items);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, []);

  const applySoftwareUpload = (value: string, uploaded?: UploadedMedia) => {
    setEditingSoftware((prev) => ({
      ...prev,
      downloadUrl: value,
      softwareName: prev.softwareName || uploaded?.filename || prev.softwareName,
    }));
  };

  const handleCreateSoftware = async () => {
    if (!editingSoftware.softwareName || !editingSoftware.downloadUrl) {
      showError('requiredFields');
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
      showMessage('softwareCreatedSuccessfully');
    } catch {
      showError('failedToCreateSoftware');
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
      showMessage('softwareUpdatedSuccessfully');
    } catch {
      showError('failedToUpdateSoftware');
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
      showMessage('softwareDeletedSuccessfully');
    } catch {
      showError('failedToDeleteSoftware');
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

  if (loading || failed) {
    return <TableState className={`border border-slate-200 bg-white p-12 text-center ${failed ? 'text-red-600' : 'text-slate-500'}`}>
      {failed ? labels.loadFailed : labels.loading}
    </TableState>;
  }

  return (
    <>
      {notice && <PanelNotice notice={notice} onDismiss={dismiss} />}
      <div className="rounded-none border border-slate-200 bg-white p-4">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="flex items-center gap-2 font-semibold text-slate-900">
            <Monitor size={16} className="text-blue-500" />
            {labels.softwareList}
          </h2>
          <button onClick={openNewSoftwareModal} className={adminPrimaryButtonClass}>
            <Plus size={16} />
            {labels.addSoftware}
          </button>
        </div>

        {softwareList.length === 0 ? (
          <TableState className="py-8 text-center text-slate-500">
            {labels.noSoftware}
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
                    {labels.downloadUrl}
                  </th>
                  <th className="px-3 py-2 text-left font-medium text-slate-600">
                    {labels.description}
                  </th>
                  <th className="px-3 py-2 text-right font-medium text-slate-600">
                    {labels.actions}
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
                          title={labels.edit}
                        >
                          <Edit3 size={14} />
                        </button>
                        <button
                          onClick={() => setShowSoftwareDeleteConfirm(software.id)}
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

      {showSoftwareModal && (
        <ModalShell
          closeLabel={labels.close}
          title={selectedSoftware ? labels.editSoftware : labels.addSoftware}
          onClose={() => setShowSoftwareModal(false)}
          footer={
            <>
              <button onClick={() => setShowSoftwareModal(false)} className={adminSecondaryButtonClass}>
                {labels.cancel}
              </button>
              <button
                onClick={selectedSoftware ? handleUpdateSoftware : handleCreateSoftware}
                className={adminPrimaryButtonClass}
              >
                {selectedSoftware ? labels.save : labels.create}
              </button>
            </>
          }
        >
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              {labels.softwareNameRequired}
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
              {labels.downloadUrlRequired}
            </label>
            <FileUploadField
              value={editingSoftware.downloadUrl || ''}
              onChange={applySoftwareUpload}
              uploadScope="software"
              placeholder="data/software/xxx.exe; /uploads/files/software/..."
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              {labels.softwareDescription}
            </label>
            <textarea
              value={editingSoftware.description || ''}
              onChange={(e) => setEditingSoftware({ ...editingSoftware, description: e.target.value })}
              className="w-full rounded-none border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows={3}
            />
          </div>
        </ModalShell>
      )}

      {showSoftwareDeleteConfirm !== null && (
        <ConfirmDialog
          title={labels.confirmDelete}
          message={labels.deleteSoftwarePrompt}
          cancelText={labels.cancel}
          confirmText={labels.delete}
          onCancel={() => setShowSoftwareDeleteConfirm(null)}
          onConfirm={() => handleDeleteSoftware(showSoftwareDeleteConfirm)}
        />
      )}
    </>
  );
}
