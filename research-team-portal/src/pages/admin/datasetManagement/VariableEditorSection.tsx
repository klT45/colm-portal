import type React from 'react';
import { CheckCircle, Edit3, ExternalLink, FolderSearch, Link, X } from 'lucide-react';
import type { DatasetDto, UpdateVariableRequest, VariableDto } from '../../../services/adminDatasetService';
import type { UploadedMedia } from '../../../services/adminMediaService';
import { FileUploadField } from '../pageManagement/SharedEditors';
import type { FileBrowserTarget, LanguageCode } from './types';

interface VariableEditorSectionProps {
  language: LanguageCode;
  selectedDataset: DatasetDto;
  variables: VariableDto[];
  editingVariable: VariableDto | null;
  onVariableFieldChange: (field: keyof UpdateVariableRequest, value: string) => void;
  onVariableUpload: (value: string, uploaded?: UploadedMedia) => void;
  onSaveVariable: (variable: VariableDto) => void;
  onEditVariable: (variable: VariableDto | null) => void;
  onOpenFileBrowser: (target: FileBrowserTarget) => void;
}

export const VariableEditorSection: React.FC<VariableEditorSectionProps> = ({
  language,
  selectedDataset,
  variables,
  editingVariable,
  onVariableFieldChange,
  onVariableUpload,
  onSaveVariable,
  onEditVariable,
  onOpenFileBrowser,
}) => {
  return (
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
                                    onChange={(e) => onVariableFieldChange('name', e.target.value)}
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
                                    onChange={(e) => onVariableFieldChange('description', e.target.value)}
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
                                    onChange={(e) => onVariableFieldChange('unit', e.target.value)}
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
                                    onChange={(e) => onVariableFieldChange('filename', e.target.value)}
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
                                        onChange={onVariableUpload}
                                        uploadScope={`dataset-${selectedDataset.id || 'variable'}`}
                                        accept=".nc,.csv,.txt,.json,.zip,.gz"
                                        placeholder="data/dataset/... or /uploads/files/..."
                                      />
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() => onOpenFileBrowser({ kind: 'variable' })}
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
                                      onClick={() => onSaveVariable(variable)}
                                      className="rounded-none p-1 text-emerald-600 hover:bg-emerald-50"
                                      title={language === 'cn' ? '保存' : 'Save'}
                                    >
                                      <CheckCircle className="h-4 w-4" />
                                    </button>
                                    <button
                                      onClick={() => onEditVariable(null)}
                                      className="rounded-none p-1 text-slate-400 hover:bg-slate-100"
                                      title={language === 'cn' ? '取消' : 'Cancel'}
                                    >
                                      <X className="h-4 w-4" />
                                    </button>
                                  </div>
                                ) : (
                                  <button
                                    onClick={() => onEditVariable(variable)}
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
  );
};
