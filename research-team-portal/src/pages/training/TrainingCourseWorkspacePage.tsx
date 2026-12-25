import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpenCheck,
  CalendarDays,
  Clock3,
  Download,
  FileArchive,
  FileText,
  GraduationCap,
  LoaderCircle,
  MapPin,
  Send,
  Trash2,
  UploadCloud,
  UserRound,
} from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import {
  trainingService,
  TrainingAssignmentSubmission,
  TrainingCourseSchedule,
  TrainingCourseWorkspace,
  TrainingMaterial,
} from '../../services/trainingService';
import { RoutePath } from '../../types';

const acceptedExtensions = '.pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.rar,.zip,.7z,.tar,.gz,.txt,.csv,.nc';

const formatDateTime = (value?: string | null, language: 'cn' | 'en' = 'cn') => {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(language === 'cn' ? 'zh-CN' : 'en-US', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date);
};

const formatFileSize = (size?: number | null) => {
  if (!size || size <= 0) return '-';
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / 1024 / 1024).toFixed(1)} MB`;
};

const scheduleDuration = (schedule: TrainingCourseSchedule, language: 'cn' | 'en') => {
  if (!schedule.startTime || !schedule.endTime) return '-';
  const start = new Date(schedule.startTime).getTime();
  const end = new Date(schedule.endTime).getTime();
  if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) return '-';
  const minutes = Math.round((end - start) / 60000);
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (language === 'en') return `${hours ? `${hours}h ` : ''}${rest ? `${rest}m` : ''}`.trim();
  return `${hours ? `${hours} 小时` : ''}${rest ? ` ${rest} 分钟` : ''}`.trim();
};

export const TrainingCourseWorkspacePage: React.FC = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const { language } = useLanguage();
  const lang = language === 'en' ? 'en' : 'cn';
  const inputRef = useRef<HTMLInputElement>(null);
  const numericCourseId = Number(courseId);
  const [workspace, setWorkspace] = useState<TrainingCourseWorkspace | null>(null);
  const [assignmentName, setAssignmentName] = useState('');
  const [assignmentFile, setAssignmentFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const text = useMemo(() => lang === 'cn' ? {
    back: '返回课程详情',
    eyebrow: '课程管理',
    loading: '正在加载课程工作台...',
    schedule: '课程安排',
    courseInfo: '课程信息',
    topic: '课程主题',
    time: '上课时间',
    duration: '时长',
    location: '上课地点',
    teacher: '授课老师',
    coursePeriod: '课程周期',
    delivery: '举办形式',
    registration: '报名状态',
    approved: '审核通过',
    assignment: '作业提交',
    assignmentHint: '填写作业名称并上传文件，提交后管理员可在管理端查阅。',
    assignmentName: '作业名称',
    assignmentNamePlaceholder: '例如：第一单元课后练习',
    assignmentFile: '作业上传',
    chooseFile: '选择文件',
    submit: '提交作业',
    submitting: '正在提交...',
    fileTypes: '支持 PDF、Word、PowerPoint、Excel、RAR、ZIP、7Z、TXT、CSV、NC 等文件，单文件不超过 100MB。',
    submitted: '已提交作业',
    noSubmissions: '暂未提交作业。',
    delete: '删除',
    materials: '资料下载',
    materialHint: '点击文件即可通过课程权限接口直接下载。',
    uploadedAt: '上传时间',
    noMaterials: '管理员尚未上传课程资料。',
    submitSuccess: '作业提交成功。',
    deleteConfirm: '确认删除这份作业吗？',
    downloadFailed: '文件下载失败。',
  } : {
    back: 'Back to course',
    eyebrow: 'Course Workspace',
    loading: 'Loading course workspace...',
    schedule: 'Schedule',
    courseInfo: 'Course Information',
    topic: 'Topic',
    time: 'Class Time',
    duration: 'Duration',
    location: 'Location',
    teacher: 'Instructor',
    coursePeriod: 'Course Period',
    delivery: 'Delivery',
    registration: 'Registration',
    approved: 'Approved',
    assignment: 'Assignment Submission',
    assignmentHint: 'Name and upload your assignment. Administrators can review it after submission.',
    assignmentName: 'Assignment Name',
    assignmentNamePlaceholder: 'For example: Unit 1 Exercise',
    assignmentFile: 'Assignment File',
    chooseFile: 'Choose File',
    submit: 'Submit Assignment',
    submitting: 'Submitting...',
    fileTypes: 'PDF, Word, PowerPoint, Excel, RAR, ZIP, 7Z, TXT, CSV, and NC files are supported, up to 100MB.',
    submitted: 'Submitted Assignments',
    noSubmissions: 'No assignments submitted yet.',
    delete: 'Delete',
    materials: 'Course Materials',
    materialHint: 'Select a file to download it through the protected course endpoint.',
    uploadedAt: 'Uploaded',
    noMaterials: 'No course materials have been uploaded.',
    submitSuccess: 'Assignment submitted successfully.',
    deleteConfirm: 'Delete this assignment?',
    downloadFailed: 'File download failed.',
  }, [lang]);

  const loadWorkspace = async () => {
    if (!Number.isFinite(numericCourseId)) {
      setError(lang === 'cn' ? '课程编号无效。' : 'Invalid course id.');
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setError('');
    try {
      setWorkspace(await trainingService.getCourseWorkspace(numericCourseId));
    } catch (loadError: any) {
      setWorkspace(null);
      setError(String(loadError?.message || (lang === 'cn' ? '课程工作台加载失败。' : 'Failed to load course workspace.')));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadWorkspace();
  }, [numericCourseId, lang]);

  const submitAssignment = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!assignmentName.trim()) {
      setError(lang === 'cn' ? '请填写作业名称。' : 'Assignment name is required.');
      return;
    }
    if (!assignmentFile) {
      setError(lang === 'cn' ? '请选择作业文件。' : 'Please choose an assignment file.');
      return;
    }

    setIsSubmitting(true);
    setError('');
    setSuccess('');
    try {
      const submission = await trainingService.submitAssignment(numericCourseId, assignmentName.trim(), assignmentFile);
      setWorkspace((current) => current ? { ...current, submissions: [submission, ...current.submissions] } : current);
      setAssignmentName('');
      setAssignmentFile(null);
      if (inputRef.current) inputRef.current.value = '';
      setSuccess(text.submitSuccess);
    } catch (submitError: any) {
      setError(String(submitError?.message || (lang === 'cn' ? '作业提交失败。' : 'Failed to submit assignment.')));
    } finally {
      setIsSubmitting(false);
    }
  };

  const download = async (path: string, key: string) => {
    setDownloadingId(key);
    setError('');
    try {
      await trainingService.downloadWorkspaceFile(path);
    } catch (downloadError: any) {
      setError(String(downloadError?.message || text.downloadFailed));
    } finally {
      setDownloadingId(null);
    }
  };

  const deleteSubmission = async (submission: TrainingAssignmentSubmission) => {
    if (!window.confirm(text.deleteConfirm)) return;
    setError('');
    try {
      await trainingService.deleteSubmission(numericCourseId, submission.id);
      setWorkspace((current) => current
        ? { ...current, submissions: current.submissions.filter((item) => item.id !== submission.id) }
        : current);
    } catch (deleteError: any) {
      setError(String(deleteError?.message || (lang === 'cn' ? '作业删除失败。' : 'Failed to delete assignment.')));
    }
  };

  if (isLoading) {
    return (
      <div className="mx-auto flex min-h-[55vh] max-w-6xl items-center justify-center px-4">
        <div className="flex items-center gap-3 text-sm font-medium text-slate-600">
          <LoaderCircle className="h-5 w-5 animate-spin text-sky-600" />
          {text.loading}
        </div>
      </div>
    );
  }

  if (!workspace) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <button type="button" onClick={() => navigate(`${RoutePath.TRAINING_CLASS}/courses/${numericCourseId}`)} className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-sky-700">
          <ArrowLeft className="h-4 w-4" /> {text.back}
        </button>
        <div className="rounded-none border border-rose-200 bg-rose-50 px-6 py-8 text-rose-700">{error}</div>
      </div>
    );
  }

  const { course, submissions } = workspace;

  return (
    <div className="min-h-screen bg-[#f5f7f8]">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <button type="button" onClick={() => navigate(`${RoutePath.TRAINING_CLASS}/courses/${course.id}`)} className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-sky-700">
          <ArrowLeft className="h-4 w-4" /> {text.back}
        </button>

        <header className="relative overflow-hidden rounded-none bg-slate-950 px-6 py-7 text-white shadow-xl sm:px-8">
          <div className="absolute -right-20 -top-24 h-64 w-64 rounded-none border border-sky-300/20 bg-sky-400/10" />
          <div className="absolute bottom-0 right-28 h-px w-56 bg-gradient-to-r from-transparent via-sky-300/60 to-transparent" />
          <div className="relative max-w-4xl">
            <div className="mb-3 inline-flex items-center gap-2 rounded-none border border-sky-300/30 bg-sky-300/10 px-3 py-1 text-xs font-semibold tracking-[0.14em] text-sky-200">
              <BookOpenCheck className="h-3.5 w-3.5" /> {text.eyebrow}
            </div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{course.name}</h1>
            {course.description ? <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-300">{course.description}</p> : null}
          </div>
        </header>

        {error ? <div className="mt-5 rounded-none border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div> : null}
        {success ? <div className="mt-5 rounded-none border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{success}</div> : null}

        <section className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
          <div className="overflow-hidden rounded-none border border-slate-200 bg-white shadow-sm">
            <SectionTitle icon={<CalendarDays className="h-5 w-5" />} title={text.schedule} count={course.schedules.length} />
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-100 text-sm">
                <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-[0.08em] text-slate-500">
                  <tr>
                    <th className="px-5 py-3">{text.topic}</th>
                    <th className="px-5 py-3">{text.time}</th>
                    <th className="px-5 py-3">{text.duration}</th>
                    <th className="px-5 py-3">{text.location}</th>
                    <th className="px-5 py-3">{text.teacher}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {course.schedules.length ? course.schedules.map((schedule) => (
                    <tr key={schedule.id} className="align-top transition hover:bg-sky-50/40">
                      <td className="max-w-[260px] px-5 py-4 font-semibold text-slate-900">{schedule.title || '-'}</td>
                      <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                        <div>{formatDateTime(schedule.startTime, lang)}</div>
                        {schedule.endTime ? <div className="mt-1 text-xs text-slate-400">— {formatDateTime(schedule.endTime, lang)}</div> : null}
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-slate-600">{scheduleDuration(schedule, lang)}</td>
                      <td className="px-5 py-4 text-slate-600">{schedule.location || course.location || '-'}</td>
                      <td className="px-5 py-4 text-slate-600">{schedule.teachers || course.teachers || '-'}</td>
                    </tr>
                  )) : (
                    <tr><td colSpan={5} className="px-5 py-10 text-center text-slate-500">-</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <aside className="rounded-none border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
              <span className="flex h-10 w-10 items-center justify-center rounded-none bg-sky-50 text-sky-700"><GraduationCap className="h-5 w-5" /></span>
              <h2 className="font-bold text-slate-950">{text.courseInfo}</h2>
            </div>
            <div className="mt-4 space-y-4">
              <InfoRow icon={<Clock3 />} label={text.coursePeriod} value={`${formatDateTime(course.startDate, lang)} — ${formatDateTime(course.endDate, lang)}`} />
              <InfoRow icon={<MapPin />} label={text.location} value={course.location || '-'} />
              <InfoRow icon={<UserRound />} label={text.teacher} value={course.teachers || '-'} />
              <InfoRow icon={<BookOpenCheck />} label={text.delivery} value={course.deliveryFormat || (course.online ? (lang === 'cn' ? '线上' : 'Online') : (lang === 'cn' ? '线下' : 'On site'))} />
              <InfoRow icon={<GraduationCap />} label={text.registration} value={text.approved} accent />
            </div>
          </aside>
        </section>

        <section className="mt-6 overflow-hidden rounded-none border border-slate-200 bg-white shadow-sm">
          <SectionTitle icon={<UploadCloud className="h-5 w-5" />} title={text.assignment} subtitle={text.assignmentHint} />
          <form onSubmit={submitAssignment} className="divide-y divide-slate-100">
            <FormRow label={text.assignmentName}>
              <input value={assignmentName} onChange={(event) => setAssignmentName(event.target.value)} maxLength={200} placeholder={text.assignmentNamePlaceholder} className="w-full rounded-none border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-100" />
            </FormRow>
            <FormRow label={text.assignmentFile}>
              <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-none border border-dashed border-sky-300 bg-sky-50 px-4 py-3 text-sm font-semibold text-sky-700 transition hover:bg-sky-100">
                  <FileArchive className="h-4 w-4" />
                  {assignmentFile?.name || text.chooseFile}
                  <input ref={inputRef} type="file" accept={acceptedExtensions} onChange={(event) => setAssignmentFile(event.target.files?.[0] || null)} className="hidden" />
                </label>
                <button type="submit" disabled={isSubmitting} className="inline-flex items-center justify-center gap-2 rounded-none bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-60">
                  {isSubmitting ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                  {isSubmitting ? text.submitting : text.submit}
                </button>
                <p className="text-xs leading-5 text-slate-500">{text.fileTypes}</p>
              </div>
            </FormRow>
          </form>

          <div className="border-t border-slate-200 bg-slate-50/70 px-5 py-4">
            <h3 className="text-sm font-bold text-slate-800">{text.submitted}</h3>
          </div>
          <div className="divide-y divide-slate-100">
            {submissions.length ? submissions.map((submission) => (
              <div key={submission.id} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-start gap-3">
                  <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-none bg-white text-sky-700 shadow-sm ring-1 ring-slate-200"><FileText className="h-5 w-5" /></span>
                  <div className="min-w-0">
                    <div className="font-semibold text-slate-900">{submission.assignmentName}</div>
                    <div className="mt-1 truncate text-xs text-slate-500">{submission.originalFilename} · {formatFileSize(submission.fileSize)} · {formatDateTime(submission.submittedAt, lang)}</div>
                  </div>
                </div>
                <div className="flex gap-2 sm:flex-shrink-0">
                  <button type="button" onClick={() => download(submission.downloadUrl, `submission-${submission.id}`)} disabled={downloadingId === `submission-${submission.id}`} className="inline-flex items-center gap-2 rounded-none border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:border-sky-300 hover:text-sky-700">
                    {downloadingId === `submission-${submission.id}` ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" /> : <Download className="h-3.5 w-3.5" />}
                    {submission.fileType || 'FILE'}
                  </button>
                  <button type="button" onClick={() => deleteSubmission(submission)} className="inline-flex items-center gap-2 rounded-none border border-rose-200 bg-white px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50">
                    <Trash2 className="h-3.5 w-3.5" /> {text.delete}
                  </button>
                </div>
              </div>
            )) : <div className="px-5 py-8 text-sm text-slate-500">{text.noSubmissions}</div>}
          </div>
        </section>

        <section className="mt-6 overflow-hidden rounded-none border border-slate-200 bg-white shadow-sm">
          <SectionTitle icon={<Download className="h-5 w-5" />} title={text.materials} subtitle={text.materialHint} count={course.materials.length} />
          <div className="divide-y divide-slate-100">
            {course.materials.length ? course.materials.map((material) => (
              <MaterialRow key={material.id} material={material} language={lang} uploadedLabel={text.uploadedAt} loading={downloadingId === `material-${material.id}`} onDownload={() => download(material.downloadUrl, `material-${material.id}`)} />
            )) : <div className="px-5 py-10 text-sm text-slate-500">{text.noMaterials}</div>}
          </div>
        </section>
      </div>
    </div>
  );
};

const SectionTitle = ({ icon, title, subtitle, count }: { icon: React.ReactNode; title: string; subtitle?: string; count?: number }) => (
  <div className="flex flex-col gap-2 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
    <div className="flex items-start gap-3">
      <span className="mt-0.5 text-sky-700">{icon}</span>
      <div>
        <h2 className="font-bold text-slate-950">{title}</h2>
        {subtitle ? <p className="mt-1 text-xs leading-5 text-slate-500">{subtitle}</p> : null}
      </div>
    </div>
    {count != null ? <span className="rounded-none bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">{count}</span> : null}
  </div>
);

const InfoRow = ({ icon, label, value, accent = false }: { icon: React.ReactElement; label: string; value: string; accent?: boolean }) => (
  <div className="flex gap-3">
    <span className={`mt-0.5 [&>svg]:h-4 [&>svg]:w-4 ${accent ? 'text-emerald-600' : 'text-slate-400'}`}>{icon}</span>
    <div className="min-w-0">
      <div className="text-xs font-semibold text-slate-500">{label}</div>
      <div className={`mt-1 text-sm font-semibold ${accent ? 'text-emerald-700' : 'text-slate-900'}`}>{value}</div>
    </div>
  </div>
);

const FormRow = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="grid gap-3 px-5 py-5 md:grid-cols-[150px_minmax(0,1fr)] md:items-center">
    <label className="text-sm font-bold text-slate-800">{label}</label>
    <div>{children}</div>
  </div>
);

const MaterialRow = ({ material, language, uploadedLabel, loading, onDownload }: { material: TrainingMaterial; language: 'cn' | 'en'; uploadedLabel: string; loading: boolean; onDownload: () => void }) => (
  <button type="button" onClick={onDownload} disabled={loading} className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition hover:bg-sky-50/50 disabled:opacity-60">
    <div className="flex min-w-0 items-center gap-3">
      <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-none bg-slate-100 text-slate-600"><FileText className="h-5 w-5" /></span>
      <div className="min-w-0">
        <div className="truncate font-semibold text-slate-900">{material.name}</div>
        <div className="mt-1 text-xs text-slate-500">{uploadedLabel}: {formatDateTime(material.uploadTime, language)} · {formatFileSize(material.fileSize)}</div>
      </div>
    </div>
    <span className="inline-flex flex-shrink-0 items-center gap-2 rounded-none border border-sky-200 bg-sky-50 px-3 py-2 text-xs font-semibold text-sky-700">
      {material.format || 'FILE'} {loading ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" /> : <Download className="h-3.5 w-3.5" />}
    </span>
  </button>
);
