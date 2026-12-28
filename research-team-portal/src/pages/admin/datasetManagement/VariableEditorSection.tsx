import type React from 'react';
import { Edit3, ExternalLink, FolderSearch, Plus, Trash2 } from 'lucide-react';
import type { DatasetDto, VariableDraft, VariableDto } from '../../../services/adminDatasetService';
import type { UploadedMedia } from '../../../services/adminMediaService';
import { adminIconButtonClass, adminIconDangerButtonClass, adminSecondaryButtonClass } from '../adminUi';
import { FileUploadField } from '../pageManagement/SharedEditors';
import type { FileBrowserTarget, LanguageCode } from './types';

interface VariableEditorSectionProps {
  language: LanguageCode;
  selectedDataset: DatasetDto;
  variables: VariableDto[];
  editingVariable: VariableDraft | null;
  onVariableFieldChange: (field: keyof VariableDraft, value: string | number) => void;
  onVariableUpload: (value: string, uploaded?: UploadedMedia) => void;
  onSaveVariable: () => void;
  onEditVariable: (variable: VariableDraft | null) => void;
  onDeleteVariable: (variable: VariableDto) => void;
  onOpenFileBrowser: (target: FileBrowserTarget) => void;
}

const inputClass = 'mt-1 w-full rounded-none border border-slate-300 px-3 py-2 text-slate-900 focus:border-blue-600';
const primaryClass = 'inline-flex items-center justify-center gap-2 rounded-none bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700';

export const VariableEditorSection: React.FC<VariableEditorSectionProps> = ({
  language, selectedDataset, variables, editingVariable: draft, onVariableFieldChange,
  onVariableUpload, onSaveVariable, onEditVariable, onDeleteVariable, onOpenFileBrowser,
}) => {
  const cn = language === 'cn';
  if (draft) {
    return (
      <div className="grid min-w-0 gap-4 text-sm text-slate-700 sm:grid-cols-2">
        <label>{cn ? '变量名' : 'Name'} *
          <input className={inputClass} value={draft.name} onChange={e => onVariableFieldChange('name', e.target.value)} />
        </label>
        <label>{cn ? '年份' : 'Year'} *
          <input className={inputClass} type="number" disabled={draft.id !== undefined} value={draft.year || ''}
            onChange={e => onVariableFieldChange('year', Number(e.target.value))} />
        </label>
        <label>{cn ? '描述' : 'Description'}
          <input className={inputClass} value={draft.description ?? ''} onChange={e => onVariableFieldChange('description', e.target.value)} />
        </label>
        <label>{cn ? '单位' : 'Unit'}
          <input className={inputClass} value={draft.unit ?? ''} onChange={e => onVariableFieldChange('unit', e.target.value)} />
        </label>
        <label className="sm:col-span-2">{cn ? '文件名' : 'Filename'} *
          <input className={inputClass} value={draft.filename} onChange={e => onVariableFieldChange('filename', e.target.value)} />
        </label>
        <div className="min-w-0 space-y-2 sm:col-span-2">
          <span>{cn ? '下载地址' : 'Download URL'}</span>
          <FileUploadField value={draft.downloadUrl ?? ''} onChange={onVariableUpload}
            uploadScope={`dataset-${selectedDataset.id}`} accept=".nc,.csv,.txt,.json,.zip,.gz"
            placeholder="data/dataset/... or /uploads/files/..." />
          <button type="button" onClick={() => onOpenFileBrowser({ kind: 'variable' })} className={adminSecondaryButtonClass}>
            <FolderSearch size={16} />{cn ? '从服务器文件中选择' : 'Browse server files'}
          </button>
        </div>
        <div className="flex justify-end gap-2 sm:col-span-2">
          <button className={adminSecondaryButtonClass} onClick={() => onEditVariable(null)}>{cn ? '取消' : 'Cancel'}</button>
          <button className={primaryClass} onClick={onSaveVariable}>{cn ? '保存' : 'Save'}</button>
        </div>
      </div>
    );
  }
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-slate-500">
        <span>{cn ? `共 ${variables.length} 个变量` : `${variables.length} variables`}</span>
        <button className={primaryClass} onClick={() => onEditVariable({
          datasetId: selectedDataset.id, name: '', year: new Date().getFullYear(), filename: '',
        })}><Plus size={16} />{cn ? '新增变量' : 'Add variable'}</button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm text-slate-600">
          <thead className="bg-slate-100 text-slate-700">
            <tr>{(cn ? ['变量名', '描述', '单位', '年份', '文件名', '下载地址', '操作']
              : ['Name', 'Description', 'Unit', 'Year', 'Filename', 'Download URL', 'Actions']).map(label => (
              <th key={label} className="whitespace-nowrap px-3 py-3 font-medium">{label}</th>
            ))}</tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {variables.map(variable => (
              <tr key={variable.id} className="hover:bg-slate-50">
                <td className="px-3 py-3 font-mono text-blue-600">{variable.name}</td>
                <td className="px-3 py-3">{variable.description || '-'}</td>
                <td className="px-3 py-3">{variable.unit || '-'}</td>
                <td className="px-3 py-3">{variable.year}</td>
                <td className="px-3 py-3 font-mono text-xs">{variable.filename}</td>
                <td className="px-3 py-3">{variable.downloadUrl && (
                  <a href={variable.downloadUrl} target="_blank" rel="noopener noreferrer" className="text-blue-600" title={variable.downloadUrl}><ExternalLink size={16} /></a>
                )}</td>
                <td className="whitespace-nowrap px-3 py-3">
                  <button className={adminIconButtonClass} onClick={() => onEditVariable(variable)} title={cn ? '编辑' : 'Edit'}><Edit3 size={16} /></button>
                  <button className={adminIconDangerButtonClass} onClick={() => onDeleteVariable(variable)} title={cn ? '删除变量' : 'Delete variable'}><Trash2 size={16} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!variables.length && <p className="py-8 text-center text-slate-500">{cn ? '暂无变量' : 'No variables'}</p>}
      </div>
    </div>
  );
};
