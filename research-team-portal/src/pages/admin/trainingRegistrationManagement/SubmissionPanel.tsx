import type { Dispatch, SetStateAction } from 'react';
import { Download, Trash2 } from 'lucide-react';
import { SearchInput } from '../../../components/admin/SearchInput';
import { TableState } from '../../../components/admin/TableState';
import type { TrainingAssignmentSubmission, TrainingCourse } from '../../../services/trainingService';
import { adminIconButtonClass, adminIconDangerButtonClass } from '../adminUi';
import type { TrainingText } from './types';
import { formatDateTime, formatFileSize, inputClass } from './utils';

interface SubmissionPanelProps {
  courses: TrainingCourse[];
  filteredSubmissions: TrainingAssignmentSubmission[];
  submissionCourseFilter: 'all' | number;
  submissionKeyword: string;
  locale: string;
  language: 'cn' | 'en';
  text: TrainingText;
  setSubmissionCourseFilter: Dispatch<SetStateAction<'all' | number>>;
  setSubmissionKeyword: Dispatch<SetStateAction<string>>;
  handleDownloadSubmission: (submission: TrainingAssignmentSubmission) => Promise<void>;
  handleDeleteSubmission: (submission: TrainingAssignmentSubmission) => Promise<void>;
}

export const SubmissionPanel = ({
  courses,
  filteredSubmissions,
  submissionCourseFilter,
  submissionKeyword,
  locale,
  language,
  text,
  setSubmissionCourseFilter,
  setSubmissionKeyword,
  handleDownloadSubmission,
  handleDeleteSubmission,
}: SubmissionPanelProps) => (
        <section className="overflow-hidden rounded-none border border-slate-200 bg-white">
          <div className="flex flex-col gap-3 border-b border-slate-200 p-4 lg:flex-row lg:items-center lg:justify-between">
            <select value={submissionCourseFilter} onChange={(e) => setSubmissionCourseFilter(e.target.value === 'all' ? 'all' : Number(e.target.value))} className={`${inputClass} lg:max-w-xs`}>
              <option value="all">{text.allCourses}</option>
              {courses.map((course) => <option key={course.id} value={course.id}>{course.name}</option>)}
            </select>
            <SearchInput
              value={submissionKeyword}
              onChange={(e) => setSubmissionKeyword(e.target.value)}
              placeholder={language === 'cn' ? '搜索作业、学生、邮箱或文件名' : 'Search assignments, students, email, or filename'}
              wrapperClassName="relative block lg:w-96"
              inputClassName="w-full rounded-none border border-slate-300 py-2.5 pl-9 pr-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-100 text-sm">
              <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3">{language === 'cn' ? '作业名称' : 'Assignment'}</th>
                  <th className="px-4 py-3">{language === 'cn' ? '提交学生' : 'Student'}</th>
                  <th className="px-4 py-3">{text.course}</th>
                  <th className="px-4 py-3">{language === 'cn' ? '文件' : 'File'}</th>
                  <th className="px-4 py-3">{language === 'cn' ? '提交时间' : 'Submitted'}</th>
                  <th className="px-4 py-3 text-right">{language === 'cn' ? '操作' : 'Actions'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredSubmissions.length ? filteredSubmissions.map((submission) => (
                  <tr key={submission.id} className="hover:bg-slate-50">
                    <td className="max-w-[260px] px-4 py-3 font-semibold text-slate-900">{submission.assignmentName}</td>
                    <td className="px-4 py-3"><div>{submission.studentName}</div><div className="text-xs text-slate-500">{submission.studentEmail || '-'}</div></td>
                    <td className="max-w-[240px] px-4 py-3 text-slate-600">{submission.courseName || '-'}</td>
                    <td className="max-w-[240px] px-4 py-3"><div className="truncate text-slate-700">{submission.originalFilename}</div><div className="text-xs text-slate-500">{submission.fileType || 'FILE'} · {formatFileSize(submission.fileSize)}</div></td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-600">{formatDateTime(submission.submittedAt, locale)}</td>
                    <td className="px-4 py-3"><div className="flex justify-end gap-2"><button type="button" onClick={() => handleDownloadSubmission(submission)} className={adminIconButtonClass}><Download className="h-4 w-4" /></button><button type="button" onClick={() => handleDeleteSubmission(submission)} className={adminIconDangerButtonClass}><Trash2 className="h-4 w-4" /></button></div></td>
                  </tr>
                )) : <TableState colSpan={6} className="px-4 py-12 text-center text-slate-500">{language === 'cn' ? '暂无作业提交记录' : 'No assignment submissions yet'}</TableState>}
              </tbody>
            </table>
          </div>
        </section>
);
