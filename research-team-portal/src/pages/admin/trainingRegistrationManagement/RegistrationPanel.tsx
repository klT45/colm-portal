import type { Dispatch, SetStateAction } from 'react';
import { Download, ShieldCheck, Trash2, XCircle } from 'lucide-react';
import { SearchInput } from '../../../components/admin/SearchInput';
import { TableState } from '../../../components/admin/TableState';
import type { AdminTrainingRegistration } from '../../../services/adminTrainingService';
import type { TrainingCourse } from '../../../services/trainingService';
import { adminDangerButtonClass } from '../adminUi';
import type { ReviewDisplayStatus, TrainingText } from './types';
import { getReviewDisplayStatus, inputClass, reviewClass, reviewFilterStatuses, textareaClass } from './utils';
import { Detail } from './SharedFields';

interface RegistrationPanelProps {
  courses: TrainingCourse[];
  filteredRegistrations: AdminTrainingRegistration[];
  selectedRegistration: AdminTrainingRegistration | null;
  selectedRegistrationId: number | null;
  courseFilter: 'all' | number;
  statusFilter: 'all' | ReviewDisplayStatus;
  keyword: string;
  reviewMark: string;
  reviewLabels: Record<ReviewDisplayStatus, string>;
  isLoading: boolean;
  isExporting: boolean;
  isReviewSaving: boolean;
  language: 'cn' | 'en';
  text: TrainingText;
  setCourseFilter: Dispatch<SetStateAction<'all' | number>>;
  setStatusFilter: Dispatch<SetStateAction<'all' | ReviewDisplayStatus>>;
  setKeyword: Dispatch<SetStateAction<string>>;
  setReviewMark: Dispatch<SetStateAction<string>>;
  handleExportRegistrations: () => Promise<void>;
  selectRegistration: (item: AdminTrainingRegistration) => void;
  handleDeleteRegistration: () => Promise<void>;
  handleReview: (nextStatus: '2' | '-1') => Promise<void>;
}

export const RegistrationPanel = ({
  courses,
  filteredRegistrations,
  selectedRegistration,
  selectedRegistrationId,
  courseFilter,
  statusFilter,
  keyword,
  reviewMark,
  reviewLabels,
  isLoading,
  isExporting,
  isReviewSaving,
  language,
  text,
  setCourseFilter,
  setStatusFilter,
  setKeyword,
  setReviewMark,
  handleExportRegistrations,
  selectRegistration,
  handleDeleteRegistration,
  handleReview,
}: RegistrationPanelProps) => (
        <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(0,1.1fr)_minmax(500px,0.9fr)]">
          <section className="rounded-none border border-slate-200 bg-white">
            <div className="flex flex-col gap-3 border-b border-slate-200 p-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-wrap gap-2">
                <select value={courseFilter} onChange={(e) => setCourseFilter(e.target.value === 'all' ? 'all' : Number(e.target.value))} className={inputClass}>
                  <option value="all">{text.allCourses}</option>
                  {(() => {
                    const today = new Date().toISOString().split('T')[0];
                    const ongoing = courses.filter((c) => !c.endDate || c.endDate >= today);
                    const ended = courses.filter((c) => c.endDate && c.endDate < today);
                    return (
                      <>
                        {ongoing.length > 0 && (
                          <optgroup label={language === 'cn' ? '— 进行中 —' : '— Ongoing —'}>
                            {ongoing.map((course) => (
                              <option key={course.id} value={course.id}>{course.name}</option>
                            ))}
                          </optgroup>
                        )}
                        {ended.length > 0 && (
                          <optgroup label={language === 'cn' ? '— 已结束 —' : '— Ended —'}>
                            {ended.map((course) => (
                              <option key={course.id} value={course.id}>{course.name}</option>
                            ))}
                          </optgroup>
                        )}
                      </>
                    );
                  })()}
                </select>
                <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as 'all' | ReviewDisplayStatus)} className={inputClass}>
                  <option value="all">{text.allStatuses}</option>
                  {reviewFilterStatuses.map((status) => (
                    <option key={status} value={status}>{reviewLabels[status]}</option>
                  ))}
                </select>
              </div>
              <SearchInput
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder={text.search}
                wrapperClassName="relative block lg:w-96"
                inputClassName="w-full rounded-none border border-slate-300 py-2.5 pl-9 pr-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div className="flex items-center justify-between gap-3 border-b border-slate-200 bg-emerald-50/60 px-4 py-3">
              <span className="text-sm text-emerald-800">
                {language === 'cn'
                  ? `当前筛选共 ${filteredRegistrations.length} 条报名记录，可一键导出 CSV`
                  : `${filteredRegistrations.length} registrations under current filters, export as CSV`}
              </span>
              <button
                onClick={handleExportRegistrations}
                className="inline-flex items-center gap-2 rounded-none bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                disabled={!filteredRegistrations.length || isExporting}
              >
                <Download className={`h-4 w-4 ${isExporting ? 'animate-pulse' : ''}`} />
                {isExporting ? (language === 'cn' ? '正在导出...' : 'Exporting...') : text.export}
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-100">
                <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-4 py-3">{text.applicant}</th>
                    <th className="px-4 py-3">{text.course}</th>
                    <th className="px-4 py-3">{text.status}</th>
                    <th className="px-4 py-3">{language === 'cn' ? '研究方向' : 'Research Direction'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {isLoading ? (
                    <TableState colSpan={4} className="px-4 py-12 text-center text-slate-500">{language === 'cn' ? '加载中...' : 'Loading...'}</TableState>
                  ) : filteredRegistrations.length ? filteredRegistrations.map((item) => {
                    const status = getReviewDisplayStatus(item.reviewStatus);
                    return (
                      <tr
                        key={item.id}
                        onClick={() => selectRegistration(item)}
                        className={`cursor-pointer transition hover:bg-slate-50 ${selectedRegistrationId === item.id ? 'bg-blue-50/70' : ''}`}
                      >
                        <td className="px-4 py-3">
                          <div className="font-medium text-slate-900">{item.name}</div>
                          <div className="text-xs text-slate-500">{item.email || '-'}</div>
                          <div className="text-xs text-slate-400">{item.phone || '-'}</div>
                        </td>
                        <td className="max-w-[240px] px-4 py-3 text-slate-700">
                          <div className="line-clamp-2">{item.courseName || '-'}</div>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`inline-flex rounded-none border px-2.5 py-1 text-xs font-medium ${reviewClass[status]}`}>
                            {reviewLabels[status]}
                          </span>
                        </td>
                        <td className="max-w-[280px] px-4 py-3 text-slate-600">
                          <div className="line-clamp-2">{item.researchDirection || '-'}</div>
                        </td>
                      </tr>
                    );
                  }) : (
                    <TableState colSpan={4} className="px-4 py-12 text-center text-slate-500">{text.noRegistration}</TableState>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          <aside className="rounded-none border border-slate-200 bg-white p-4 xl:sticky xl:top-4">
            {selectedRegistration ? (
              <>
                <div className="mb-4 flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
                  <div>
                    <h2 className="text-lg font-semibold text-slate-900">{text.details}</h2>
                    <p className="mt-1 text-sm text-slate-500">#{selectedRegistration.id} / {selectedRegistration.courseName || '-'}</p>
                  </div>
                  <span className={`inline-flex rounded-none border px-3 py-1 text-xs font-semibold ${reviewClass[getReviewDisplayStatus(selectedRegistration.reviewStatus)]}`}>
                    {reviewLabels[getReviewDisplayStatus(selectedRegistration.reviewStatus)]}
                  </span>
                </div>

                <div className="grid gap-3 text-sm sm:grid-cols-2">
                  <Detail label={text.applicant} value={`${selectedRegistration.name} / ${selectedRegistration.email || '-'}`} />
                  <Detail label={language === 'cn' ? '电话' : 'Phone'} value={selectedRegistration.phone || '-'} />
                  <Detail label={language === 'cn' ? '单位' : 'Affiliation'} value={selectedRegistration.affiliation || '-'} />
                  <Detail label={language === 'cn' ? 'Linux 熟悉程度' : 'Linux Level'} value={selectedRegistration.linuxLevel == null ? '-' : String(selectedRegistration.linuxLevel)} />
                  <Detail label={language === 'cn' ? '编程语言' : 'Programming Languages'} value={selectedRegistration.programLanguages || '-'} />
                  <Detail label={language === 'cn' ? '研究方向' : 'Research Direction'} value={selectedRegistration.researchDirection || '-'} className="sm:col-span-2" />
                  <Detail label={language === 'cn' ? '报名理由' : 'Reason'} value={selectedRegistration.whyRegister || '-'} className="sm:col-span-2" />
                  <Detail label={language === 'cn' ? '研究经历' : 'Research Experience'} value={selectedRegistration.researchExperience || '-'} className="sm:col-span-2" />
                  <Detail label={language === 'cn' ? 'CoLM 计划' : 'CoLM Plan'} value={selectedRegistration.colmPlan || (selectedRegistration.hasColmPlan ? '-' : language === 'cn' ? '无' : 'No')} className="sm:col-span-2" />

                  <label className="block sm:col-span-2">
                    <div className="mb-1 text-sm font-medium text-slate-700">{text.reviewNote}</div>
                    <textarea rows={3} value={reviewMark} onChange={(e) => setReviewMark(e.target.value)} className={textareaClass} />
                  </label>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                  <button type="button" onClick={handleDeleteRegistration} className={adminDangerButtonClass}>
                    <Trash2 className="h-4 w-4" />
                    {text.deleteRegistration}
                  </button>
                  <div className="flex flex-wrap gap-2">
                    <button type="button" onClick={() => handleReview('-1')} disabled={isReviewSaving} className="inline-flex items-center gap-2 rounded-none border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-semibold text-rose-700 transition hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-60">
                      <XCircle className="h-4 w-4" />
                      {text.reject}
                    </button>
                    <button type="button" onClick={() => handleReview('2')} disabled={isReviewSaving} className="inline-flex items-center gap-2 rounded-none bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60">
                      <ShieldCheck className="h-4 w-4" />
                      {isReviewSaving ? (language === 'cn' ? '处理中...' : 'Processing...') : text.approve}
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <div className="py-12 text-center text-sm text-slate-500">{text.noRegistration}</div>
            )}
          </aside>
        </div>
);
