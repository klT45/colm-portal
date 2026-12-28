import type React from 'react';
import { Download, FileSpreadsheet } from 'lucide-react';
import type { BulkCreateInternalUserResponse } from '../../services/adminUserService';
import type { ParsedUserRow } from '../../utils/bulkUserImport';
import { ModalShell } from '../admin/ModalShell';
import type { UserManagementText } from './translations';

interface BulkImportModalProps {
  t: UserManagementText;
  bulkResult: BulkCreateInternalUserResponse | null;
  bulkSubmitting: boolean;
  bulkParsing: boolean;
  bulkValidRows: ParsedUserRow[];
  bulkInvalidRows: ParsedUserRow[];
  bulkRows: ParsedUserRow[];
  bulkFileName: string;
  bulkParseError: string;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  closeBulkModal: () => void;
  handleBulkImport: () => void;
  downloadTemplate: () => void;
  handleBulkFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  exportBulkCredentials: () => void;
  copyBulkCredentials: () => void;
}

export const BulkImportModal: React.FC<BulkImportModalProps> = ({
  t,
  bulkResult,
  bulkSubmitting,
  bulkParsing,
  bulkValidRows,
  bulkInvalidRows,
  bulkRows,
  bulkFileName,
  bulkParseError,
  fileInputRef,
  closeBulkModal,
  handleBulkImport,
  downloadTemplate,
  handleBulkFileChange,
  exportBulkCredentials,
  copyBulkCredentials,
}) => {
  return (
        <ModalShell
          title={t.bulkTitle}
          onClose={closeBulkModal}
          maxWidthClass="max-w-4xl"
          panelClassName="flex max-h-[90vh] flex-col overflow-hidden"
          bodyClassName="flex-1 space-y-4 overflow-y-auto p-6"
          footer={
            <>
              <button
                onClick={closeBulkModal}
                className="px-4 py-2 border border-slate-300 rounded-none text-slate-700 hover:bg-slate-50"
              >
                {bulkResult ? t.close : t.cancel}
              </button>
              {!bulkResult && (
                <button
                  onClick={handleBulkImport}
                  disabled={bulkSubmitting || bulkParsing || bulkValidRows.length === 0}
                  className="px-4 py-2 bg-blue-600 text-white rounded-none hover:bg-blue-700 disabled:bg-slate-400"
                >
                  {bulkSubmitting
                    ? t.bulkImporting
                    : t.bulkStartImport.replace('{count}', String(bulkValidRows.length))}
                </button>
              )}
            </>
          }
        >
              {!bulkResult && (
                <>
                  <div className="p-4 bg-blue-50 border border-blue-200 rounded-none">
                    <p className="text-sm text-blue-900">{t.bulkIntro}</p>
                    <p className="text-xs text-blue-700 mt-2">{t.bulkTemplateHint}</p>
                    <button
                      onClick={downloadTemplate}
                      className="mt-3 inline-flex items-center gap-1.5 text-sm text-blue-700 hover:text-blue-900 hover:underline"
                    >
                      <Download size={14} />
                      {t.bulkDownloadTemplate}
                    </button>
                  </div>

                  <div className="flex items-center gap-3">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".xlsx,.xls,.csv"
                      onChange={handleBulkFileChange}
                      className="hidden"
                    />
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      disabled={bulkParsing || bulkSubmitting}
                      className="inline-flex items-center gap-2 px-4 py-2 border border-slate-300 rounded-none text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                    >
                      <FileSpreadsheet size={16} />
                      {bulkFileName ? t.bulkReselect : t.bulkSelectFile}
                    </button>
                    {bulkFileName && (
                      <span className="text-sm text-slate-600 truncate">{bulkFileName}</span>
                    )}
                    {bulkParsing && <span className="text-sm text-slate-500">{t.bulkParsing}</span>}
                  </div>

                  {bulkParseError && (
                    <div className="p-3 bg-red-50 border border-red-200 rounded-none text-red-700 text-sm">
                      {bulkParseError}
                    </div>
                  )}

                  {bulkRows.length > 0 && (
                    <div>
                      <div className="flex items-center gap-3 mb-2">
                        <h4 className="text-sm font-medium text-slate-900">{t.bulkPreview}</h4>
                        <span className="px-2 py-0.5 text-xs bg-emerald-100 text-emerald-700 rounded-none">
                          {t.bulkReady.replace('{count}', String(bulkValidRows.length))}
                        </span>
                        {bulkInvalidRows.length > 0 && (
                          <span className="px-2 py-0.5 text-xs bg-amber-100 text-amber-700 rounded-none">
                            {t.bulkSkipped.replace('{count}', String(bulkInvalidRows.length))}
                          </span>
                        )}
                      </div>
                      <div className="border border-slate-200 rounded-none overflow-hidden">
                        <div className="max-h-72 overflow-y-auto">
                          <table className="w-full text-sm">
                            <thead className="bg-slate-50 sticky top-0">
                              <tr>
                                <th className="px-3 py-2 text-left font-medium text-slate-600">{t.bulkRow}</th>
                                <th className="px-3 py-2 text-left font-medium text-slate-600">{t.realName}</th>
                                <th className="px-3 py-2 text-left font-medium text-slate-600">{t.email}</th>
                                <th className="px-3 py-2 text-left font-medium text-slate-600">{t.username}</th>
                                <th className="px-3 py-2 text-left font-medium text-slate-600">{t.bulkDefaultPassword}</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                              {bulkRows.map((row) => (
                                <tr key={row.rowNumber} className={row.error ? 'bg-amber-50' : ''}>
                                  <td className="px-3 py-2 text-slate-500">{row.rowNumber}</td>
                                  <td className="px-3 py-2 text-slate-900">{row.realName || '-'}</td>
                                  <td className="px-3 py-2 text-slate-600">{row.email || '-'}</td>
                                  {row.error ? (
                                    <td className="px-3 py-2 text-amber-700" colSpan={2}>
                                      {row.error}
                                    </td>
                                  ) : (
                                    <>
                                      <td className="px-3 py-2 text-slate-600">{row.username}</td>
                                      <td className="px-3 py-2">
                                        <span className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded-none">
                                          {row.password}
                                        </span>
                                      </td>
                                    </>
                                  )}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>
                  )}
                </>
              )}

              {bulkResult && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <h4 className="text-sm font-medium text-slate-900">{t.bulkResultTitle}</h4>
                    <span className="px-2 py-0.5 text-xs bg-emerald-100 text-emerald-700 rounded-none">
                      {t.bulkResultSummary
                        .replace('{success}', String(bulkResult.successCount))
                        .replace('{failure}', String(bulkResult.failureCount))
                        .replace('{total}', String(bulkResult.totalCount))}
                    </span>
                  </div>

                  {bulkResult.succeeded.length > 0 && (
                    <>
                      <div className="p-3 bg-amber-50 border border-amber-200 rounded-none text-amber-800 text-xs">
                        {t.bulkPasswordNotice}
                      </div>
                      <div className="flex items-center gap-3">
                        <button
                          onClick={exportBulkCredentials}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-slate-300 rounded-none text-sm text-slate-700 hover:bg-slate-50"
                        >
                          <Download size={14} />
                          {t.bulkExportCsv}
                        </button>
                        <button
                          onClick={copyBulkCredentials}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-slate-300 rounded-none text-sm text-slate-700 hover:bg-slate-50"
                        >
                          {t.bulkCopyCredentials}
                        </button>
                      </div>
                      <div className="border border-slate-200 rounded-none overflow-hidden">
                        <div className="max-h-60 overflow-y-auto">
                          <table className="w-full text-sm">
                            <thead className="bg-slate-50 sticky top-0">
                              <tr>
                                <th className="px-3 py-2 text-left font-medium text-slate-600">{t.realName}</th>
                                <th className="px-3 py-2 text-left font-medium text-slate-600">{t.username}</th>
                                <th className="px-3 py-2 text-left font-medium text-slate-600">{t.email}</th>
                                <th className="px-3 py-2 text-left font-medium text-slate-600">{t.bulkDefaultPassword}</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                              {bulkResult.succeeded.map((s) => (
                                <tr key={s.id}>
                                  <td className="px-3 py-2 text-slate-900">{s.realName || '-'}</td>
                                  <td className="px-3 py-2 text-slate-600">{s.username}</td>
                                  <td className="px-3 py-2 text-slate-600">{s.email}</td>
                                  <td className="px-3 py-2">
                                    <span className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded-none">
                                      {s.password || '-'}
                                    </span>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </>
                  )}

                  {bulkResult.failed.length > 0 && (
                    <div className="border border-red-200 rounded-none overflow-hidden">
                      <div className="max-h-48 overflow-y-auto">
                        <table className="w-full text-sm">
                          <thead className="bg-red-50 sticky top-0">
                            <tr>
                              <th className="px-3 py-2 text-left font-medium text-red-700">{t.bulkRow}</th>
                              <th className="px-3 py-2 text-left font-medium text-red-700">{t.realName}</th>
                              <th className="px-3 py-2 text-left font-medium text-red-700">{t.email}</th>
                              <th className="px-3 py-2 text-left font-medium text-red-700">{t.bulkFailureReason}</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-red-100">
                            {bulkResult.failed.map((f, idx) => (
                              <tr key={`${f.rowNumber}-${idx}`}>
                                <td className="px-3 py-2 text-slate-500">{f.rowNumber ?? '-'}</td>
                                <td className="px-3 py-2 text-slate-900">{f.realName || '-'}</td>
                                <td className="px-3 py-2 text-slate-600">{f.email || '-'}</td>
                                <td className="px-3 py-2 text-red-700">{f.reason}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              )}
        </ModalShell>
  );
};
