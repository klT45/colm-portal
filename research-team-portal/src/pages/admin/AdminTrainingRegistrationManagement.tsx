import React, { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useLanguage } from '../../contexts/LanguageContext';
import { DateTimePicker } from '../../components/DateTimePicker';
import { AlertDialog } from '../../components/ui/AlertDialog';
import { SearchInput } from '../../components/admin/SearchInput';
import { TableState } from '../../components/admin/TableState';
import {
  AdminTrainingRegistration,
  adminTrainingService,
  TrainingCourseRequest,
  TrainingCourseScheduleRequest,
} from '../../services/adminTrainingService';
import { TrainingAssignmentSubmission, TrainingCourse, TrainingCourseDetail, TrainingCourseSchedule, TrainingMaterial } from '../../services/trainingService';
import {
  AlertCircle,
  BookOpen,
  CalendarDays,
  CheckCircle,
  ClipboardList,
  Download,
  Edit3,
  FilePlus2,
  Plus,
  RefreshCw,
  Save,
  ShieldCheck,
  Trash2,
  UploadCloud,
  X,
  XCircle,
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

type MainTab = 'courses' | 'registrations' | 'submissions';
type ReviewDisplayStatus = '1' | '2' | '-1';
type CourseForm = {
  name: string;
  description: string;
  deliveryFormat: string;
  targetAudience: string;
  mainContent: string;
  learningTasks: string;
  feeDescription: string;
  admissionNotice: string;
  startDate: string;
  endDate: string;
  registerStartDate: string;
  registerEndDate: string;
  location: string;
  online: boolean;
  numberLimit: string;
  teachers: string;
};

type ScheduleForm = {
  title: string;
  teachers: string;
  location: string;
  startTime: string;
  endTime: string;
};

const emptyCourseForm: CourseForm = {
  name: '',
  description: '',
  deliveryFormat: '',
  targetAudience: '',
  mainContent: '',
  learningTasks: '',
  feeDescription: '',
  admissionNotice: '',
  startDate: '',
  endDate: '',
  registerStartDate: '',
  registerEndDate: '',
  location: '',
  online: false,
  numberLimit: '',
  teachers: '',
};

const emptyScheduleForm: ScheduleForm = {
  title: '',
  teachers: '',
  location: '',
  startTime: '',
  endTime: '',
};

const reviewFilterStatuses: ReviewDisplayStatus[] = ['1', '2', '-1'];

const reviewClass: Record<ReviewDisplayStatus, string> = {
  '1': 'border-sky-200 bg-sky-50 text-sky-700',
  '2': 'border-emerald-200 bg-emerald-50 text-emerald-700',
  '-1': 'border-rose-200 bg-rose-50 text-rose-700',
};

const inputClass =
  'w-full rounded-none border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100';
const textareaClass = `${inputClass} min-h-[92px]`;

const clean = (value: string) => {
  const text = value.trim();
  return text ? text : null;
};

const toDateTimeInput = (value?: string | null) => {
  if (!value) return '';
  return value.slice(0, 16);
};

const formatDateTime = (value?: string | null, locale = 'zh-CN') => {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString(locale, {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const AdminTrainingRegistrationManagement: React.FC = () => {
  const { language } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();
  const locale = language === 'cn' ? 'zh-CN' : 'en-US';
  const routeTab: MainTab = location.pathname.endsWith('/registrations')
    ? 'registrations'
    : location.pathname.endsWith('/submissions')
      ? 'submissions'
      : 'courses';
  const [tab, setTab] = useState<MainTab>(routeTab);
  const [courses, setCourses] = useState<TrainingCourse[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState<number | null>(null);
  const [selectedCourse, setSelectedCourse] = useState<TrainingCourseDetail | null>(null);
  const [courseForm, setCourseForm] = useState<CourseForm>(emptyCourseForm);
  const [scheduleForm, setScheduleForm] = useState<ScheduleForm>(emptyScheduleForm);
  const [editingScheduleId, setEditingScheduleId] = useState<number | null>(null);
  const [registrations, setRegistrations] = useState<AdminTrainingRegistration[]>([]);
  const [submissions, setSubmissions] = useState<TrainingAssignmentSubmission[]>([]);
  const [selectedRegistrationId, setSelectedRegistrationId] = useState<number | null>(null);
  const [courseFilter, setCourseFilter] = useState<'all' | number>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | ReviewDisplayStatus>('all');
  const [keyword, setKeyword] = useState('');
  const [submissionCourseFilter, setSubmissionCourseFilter] = useState<'all' | number>('all');
  const [submissionKeyword, setSubmissionKeyword] = useState('');
  const [materialFile, setMaterialFile] = useState<File | null>(null);
  const [reviewMark, setReviewMark] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isCourseSaving, setIsCourseSaving] = useState(false);
  const [isScheduleSaving, setIsScheduleSaving] = useState(false);
  const [isReviewSaving, setIsReviewSaving] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [isMaterialUploading, setIsMaterialUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    setTab(routeTab);
  }, [routeTab]);

  const openTab = (nextTab: MainTab) => {
    setTab(nextTab);
    navigate(`/admin/training/${nextTab}`);
  };

  const text = {
    title: language === 'cn' ? '培训管理' : 'Training Management',
    desc:
      language === 'cn'
        ? '维护培训课程、课程日程，并审核用户提交的课程报名信息。'
        : 'Manage training courses, schedules, and review submitted course registrations.',
    refresh: language === 'cn' ? '刷新' : 'Refresh',
    export: language === 'cn' ? '导出报名名单' : 'Export Registration List',
    courses: language === 'cn' ? '课程管理' : 'Courses',
    registrations: language === 'cn' ? '报名审核' : 'Registration Review',
    submissions: language === 'cn' ? '作业查阅' : 'Assignments',
    newCourse: language === 'cn' ? '新建课程' : 'New Course',
    courseInfo: language === 'cn' ? '课程信息' : 'Course Information',
    schedule: language === 'cn' ? '课程日程' : 'Schedule',
    noCourse: language === 'cn' ? '暂无培训课程' : 'No training courses yet',
    noRegistration: language === 'cn' ? '暂无报名记录' : 'No registrations yet',
    saveCourse: language === 'cn' ? '保存课程' : 'Save Course',
    createCourse: language === 'cn' ? '创建课程' : 'Create Course',
    deleteCourse: language === 'cn' ? '删除课程' : 'Delete Course',
    saveSchedule: language === 'cn' ? '保存日程' : 'Save Schedule',
    addSchedule: language === 'cn' ? '添加日程' : 'Add Schedule',
    resetSchedule: language === 'cn' ? '清空日程表单' : 'Clear Schedule Form',
    applicant: language === 'cn' ? '申请人' : 'Applicant',
    course: language === 'cn' ? '课程' : 'Course',
    status: language === 'cn' ? '审核状态' : 'Review Status',
    details: language === 'cn' ? '报名详情' : 'Registration Details',
    reviewNote: language === 'cn' ? '审核备注' : 'Review Note',
    approve: language === 'cn' ? '通过' : 'Approve',
    reject: language === 'cn' ? '不通过' : 'Reject',
    deleteRegistration: language === 'cn' ? '删除报名' : 'Delete Registration',
    search: language === 'cn' ? '搜索姓名、邮箱、电话、单位或研究方向' : 'Search name, email, phone, affiliation, or topic',
    allCourses: language === 'cn' ? '全部课程' : 'All courses',
    allStatuses: language === 'cn' ? '全部状态' : 'All statuses',
    pending: language === 'cn' ? '待审核' : 'Pending Review',
    materials: language === 'cn' ? '课程资料' : 'Course Materials',
  };

  const reviewLabels: Record<ReviewDisplayStatus, string> = {
    '1': language === 'cn' ? '审核中' : 'In Review',
    '2': language === 'cn' ? '通过' : 'Approved',
    '-1': language === 'cn' ? '不通过' : 'Not Approved',
  };

  const selectedRegistration = useMemo(
    () => registrations.find((item) => item.id === selectedRegistrationId) || null,
    [registrations, selectedRegistrationId]
  );

  const filteredRegistrations = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    return registrations.filter((item) => {
      const currentStatus = getReviewDisplayStatus(item.reviewStatus);
      if (courseFilter !== 'all' && item.courseId !== courseFilter) return false;
      if (statusFilter !== 'all' && currentStatus !== statusFilter) return false;
      if (!q) return true;
      return [
        item.name,
        item.email,
        item.phone,
        item.affiliation,
        item.courseName,
        item.researchDirection,
        item.whyRegister,
      ]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(q));
    });
  }, [courseFilter, keyword, registrations, statusFilter]);

  const filteredSubmissions = useMemo(() => {
    const q = submissionKeyword.trim().toLowerCase();
    return submissions.filter((item) => {
      if (submissionCourseFilter !== 'all' && item.courseId !== submissionCourseFilter) return false;
      if (!q) return true;
      return [item.assignmentName, item.originalFilename, item.studentName, item.studentEmail, item.courseName]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(q));
    });
  }, [submissionCourseFilter, submissionKeyword, submissions]);

  const counts = useMemo(
    () => ({
      courses: courses.length,
      registrations: registrations.length,
      pending: registrations.filter((item) => getReviewDisplayStatus(item.reviewStatus) === '1').length,
      approved: registrations.filter((item) => getReviewDisplayStatus(item.reviewStatus) === '2').length,
      submissions: submissions.length,
    }),
    [courses, registrations, submissions]
  );

  const showSuccess = (message: string) => {
    setSuccess(message);
    window.setTimeout(() => setSuccess(null), 2600);
  };

  const loadAll = async (nextSelectedCourseId = selectedCourseId) => {
    setIsLoading(true);
    setError(null);
    try {
      const [nextCourses, nextRegistrations, nextSubmissions] = await Promise.all([
        adminTrainingService.listCourses(),
        adminTrainingService.listRegistrations(),
        adminTrainingService.listSubmissions(),
      ]);
      setCourses(nextCourses);
      setRegistrations(nextRegistrations);
      setSubmissions(nextSubmissions);

      const fallbackCourseId = nextSelectedCourseId ?? nextCourses[0]?.id ?? null;
      if (fallbackCourseId) {
        await selectCourse(fallbackCourseId, false);
      } else {
        setSelectedCourseId(null);
        setSelectedCourse(null);
        setCourseForm(emptyCourseForm);
      }

      // 需求4：报名详情默认不显示，点击记录后才展开
      // 移除自动选中第一条记录的逻辑
      setSelectedRegistrationId(null);
      setReviewMark('');

      // 需求3：进入报名审核页面默认只显示进行中课程的报名记录
      // 找到第一个未结束的课程（endDate >= 今天）
      if (nextCourses.length > 0) {
        const today = new Date().toISOString().split('T')[0];
        const ongoingCourse = nextCourses.find((c) => !c.endDate || c.endDate >= today);
        if (ongoingCourse && courseFilter === 'all') {
          setCourseFilter(ongoingCourse.id);
        }
      }
    } catch (err: any) {
      setError(String(err?.message || (language === 'cn' ? '加载培训管理数据失败' : 'Failed to load training data')));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const selectCourse = async (id: number, setBusy = true) => {
    if (setBusy) {
      setError(null);
    }
    try {
      const detail = await adminTrainingService.getCourse(id);
      setSelectedCourseId(id);
      setSelectedCourse(detail);
      setCourseForm(courseToForm(detail));
      setScheduleForm(emptyScheduleForm);
      setEditingScheduleId(null);
      if (courseFilter === 'all') {
        setCourseFilter(id);
      }
    } catch (err: any) {
      setError(String(err?.message || (language === 'cn' ? '加载课程详情失败' : 'Failed to load course detail')));
    }
  };

  const startNewCourse = () => {
    setSelectedCourseId(null);
    setSelectedCourse(null);
    setCourseForm(emptyCourseForm);
    setScheduleForm(emptyScheduleForm);
    setEditingScheduleId(null);
  };

  const selectRegistration = (item: AdminTrainingRegistration) => {
    setSelectedRegistrationId(item.id);
    setReviewMark(item.reviewMark || '');
  };

  const handleSaveCourse = async () => {
    if (!courseForm.name.trim()) {
      setError(language === 'cn' ? '请填写课程名称' : 'Course name is required');
      return;
    }
    
    // 验证课程时间逻辑
    if (courseForm.startDate && courseForm.endDate && courseForm.startDate >= courseForm.endDate) {
      setError(language === 'cn' ? '课程开始时间必须早于课程结束时间' : 'Course start time must be before course end time');
      return;
    }
    
    if (courseForm.registerStartDate && courseForm.startDate && courseForm.registerStartDate >= courseForm.startDate) {
      setError(language === 'cn' ? '报名开始时间必须早于课程开始时间' : 'Registration start time must be before course start time');
      return;
    }
    
    if (courseForm.registerEndDate && courseForm.endDate && courseForm.registerEndDate >= courseForm.endDate) {
      setError(language === 'cn' ? '报名结束时间必须早于课程结束时间' : 'Registration end time must be before course end time');
      return;
    }
    
    setIsCourseSaving(true);
    setError(null);
    try {
      const payload = courseFormToRequest(courseForm);
      const saved = selectedCourseId
        ? await adminTrainingService.updateCourse(selectedCourseId, payload)
        : await adminTrainingService.createCourse(payload);
      showSuccess(language === 'cn' ? '课程已保存' : 'Course saved');
      await loadAll(saved.id);
      setTab('courses');
    } catch (err: any) {
      setError(String(err?.message || (language === 'cn' ? '保存课程失败' : 'Failed to save course')));
    } finally {
      setIsCourseSaving(false);
    }
  };

  const handleDeleteCourse = async () => {
    if (!selectedCourseId || !selectedCourse) return;
    const confirmed = window.confirm(
      language === 'cn'
        ? `确认删除课程「${selectedCourse.name}」吗？\n\n课程资料将被一并删除。\n如果该课程已有报名记录或作业提交，则无法删除。`
        : `Delete course "${selectedCourse.name}"?\n\nAll uploaded materials will also be deleted.\nCourses with registration records or assignment submissions cannot be deleted.`
    );
    if (!confirmed) return;

    setError(null);
    try {
      await adminTrainingService.deleteCourse(selectedCourseId);
      showSuccess(language === 'cn' ? '课程已删除' : 'Course deleted');
      await loadAll(null);
    } catch (err: any) {
      setError(String(err?.message || (language === 'cn' ? '删除课程失败' : 'Failed to delete course')));
    }
  };

  const editSchedule = (schedule: TrainingCourseSchedule) => {
    setEditingScheduleId(schedule.id);
    setScheduleForm({
      title: schedule.title || '',
      teachers: schedule.teachers || '',
      location: schedule.location || '',
      startTime: toDateTimeInput(schedule.startTime),
      endTime: toDateTimeInput(schedule.endTime),
    });
  };

  const handleSaveSchedule = async () => {
    if (!selectedCourseId) {
      setError(language === 'cn' ? '请先选择课程' : 'Select a course first');
      return;
    }
    if (!scheduleForm.title.trim()) {
      setError(language === 'cn' ? '请填写日程主题' : 'Schedule title is required');
      return;
    }
    
    // 验证日程时间逻辑
    if (scheduleForm.startTime && scheduleForm.endTime && scheduleForm.startTime >= scheduleForm.endTime) {
      setError(language === 'cn' ? '日程开始时间必须早于日程结束时间' : 'Schedule start time must be before end time');
      return;
    }

    setIsScheduleSaving(true);
    setError(null);
    try {
      const payload = scheduleFormToRequest(scheduleForm);
      if (editingScheduleId) {
        await adminTrainingService.updateSchedule(selectedCourseId, editingScheduleId, payload);
      } else {
        await adminTrainingService.createSchedule(selectedCourseId, payload);
      }
      showSuccess(language === 'cn' ? '课程日程已保存' : 'Schedule saved');
      await selectCourse(selectedCourseId, false);
    } catch (err: any) {
      setError(String(err?.message || (language === 'cn' ? '保存日程失败' : 'Failed to save schedule')));
    } finally {
      setIsScheduleSaving(false);
    }
  };

  const handleDeleteSchedule = async (schedule: TrainingCourseSchedule) => {
    if (!selectedCourseId) return;
    const confirmed = window.confirm(
      language === 'cn' ? `确认删除日程「${schedule.title || '-'}」吗？` : `Delete schedule "${schedule.title || '-'}"?`
    );
    if (!confirmed) return;

    setError(null);
    try {
      await adminTrainingService.deleteSchedule(selectedCourseId, schedule.id);
      showSuccess(language === 'cn' ? '课程日程已删除' : 'Schedule deleted');
      await selectCourse(selectedCourseId, false);
    } catch (err: any) {
      setError(String(err?.message || (language === 'cn' ? '删除日程失败' : 'Failed to delete schedule')));
    }
  };

  const handleUploadMaterial = async () => {
    if (!selectedCourseId || !materialFile) {
      setError(language === 'cn' ? '请先选择课程和资料文件' : 'Select a course and material file first');
      return;
    }
    setIsMaterialUploading(true);
    setError(null);
    try {
      const material = await adminTrainingService.uploadMaterial(selectedCourseId, materialFile);
      setSelectedCourse((current) => current ? { ...current, materials: [material, ...current.materials] } : current);
      setCourses((current) => current.map((course) => course.id === selectedCourseId
        ? { ...course, materialCount: (course.materialCount || 0) + 1 }
        : course));
      setMaterialFile(null);
      showSuccess(language === 'cn' ? '课程资料已上传' : 'Course material uploaded');
    } catch (err: any) {
      setError(String(err?.message || (language === 'cn' ? '课程资料上传失败' : 'Failed to upload course material')));
    } finally {
      setIsMaterialUploading(false);
    }
  };

  const handleDeleteMaterial = async (material: TrainingMaterial) => {
    if (!selectedCourseId || !window.confirm(language === 'cn' ? `确认删除资料「${material.name}」吗？` : `Delete material "${material.name}"?`)) return;
    setError(null);
    try {
      await adminTrainingService.deleteMaterial(selectedCourseId, material.id);
      setSelectedCourse((current) => current
        ? { ...current, materials: current.materials.filter((item) => item.id !== material.id) }
        : current);
      setCourses((current) => current.map((course) => course.id === selectedCourseId
        ? { ...course, materialCount: Math.max(0, (course.materialCount || 0) - 1) }
        : course));
      showSuccess(language === 'cn' ? '课程资料已删除' : 'Course material deleted');
    } catch (err: any) {
      setError(String(err?.message || (language === 'cn' ? '课程资料删除失败' : 'Failed to delete course material')));
    }
  };

  const handleDownloadMaterial = async (material: TrainingMaterial) => {
    try {
      await adminTrainingService.downloadFile(`/admin/training/materials/${material.id}/download`);
    } catch (err: any) {
      setError(String(err?.message || (language === 'cn' ? '课程资料下载失败' : 'Failed to download material')));
    }
  };

  const handleDownloadSubmission = async (submission: TrainingAssignmentSubmission) => {
    try {
      await adminTrainingService.downloadFile(`/admin/training/submissions/${submission.id}/download`);
    } catch (err: any) {
      setError(String(err?.message || (language === 'cn' ? '作业下载失败' : 'Failed to download assignment')));
    }
  };

  const handleDeleteSubmission = async (submission: TrainingAssignmentSubmission) => {
    if (!window.confirm(language === 'cn' ? `确认删除「${submission.assignmentName}」吗？` : `Delete "${submission.assignmentName}"?`)) return;
    try {
      await adminTrainingService.deleteSubmission(submission.id);
      setSubmissions((current) => current.filter((item) => item.id !== submission.id));
      showSuccess(language === 'cn' ? '作业记录已删除' : 'Assignment deleted');
    } catch (err: any) {
      setError(String(err?.message || (language === 'cn' ? '作业删除失败' : 'Failed to delete assignment')));
    }
  };

  const handleReview = async (nextStatus: '2' | '-1') => {
    if (!selectedRegistration) return;
    setIsReviewSaving(true);
    setError(null);
    try {
      const updated = await adminTrainingService.updateRegistrationReview(selectedRegistration.id, {
        reviewStatus: nextStatus,
        reviewMark,
      });
      setRegistrations((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
      selectRegistration(updated);
      showSuccess(nextStatus === '2'
        ? (language === 'cn' ? '报名已通过' : 'Registration approved')
        : (language === 'cn' ? '报名未通过' : 'Registration rejected'));
    } catch (err: any) {
      setError(String(err?.message || (language === 'cn' ? '保存审核失败' : 'Failed to save review')));
    } finally {
      setIsReviewSaving(false);
    }
  };

  const handleDeleteRegistration = async () => {
    if (!selectedRegistration) return;
    const confirmed = window.confirm(
      language === 'cn'
        ? `确认删除 ${selectedRegistration.name} 的报名记录吗？`
        : `Delete registration from ${selectedRegistration.name}?`
    );
    if (!confirmed) return;

    setError(null);
    try {
      await adminTrainingService.deleteRegistration(selectedRegistration.id);
      const next = registrations.filter((item) => item.id !== selectedRegistration.id);
      setRegistrations(next);
      if (next.length) {
        selectRegistration(next[0]);
      } else {
        setSelectedRegistrationId(null);
        setReviewMark('');
      }
      showSuccess(language === 'cn' ? '报名记录已删除' : 'Registration deleted');
    } catch (err: any) {
      setError(String(err?.message || (language === 'cn' ? '删除报名失败' : 'Failed to delete registration')));
    }
  };

  const handleExportRegistrations = async () => {
    setIsExporting(true);
    setError(null);
    try {
      await adminTrainingService.exportRegistrations({
        courseId: courseFilter === 'all' ? undefined : courseFilter,
        reviewStatus: statusFilter === 'all' ? undefined : statusFilter,
        keyword,
      });
    } catch (err: any) {
      setError(String(err?.message || (language === 'cn' ? '导出报名名单失败' : 'Failed to export registration list')));
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className={adminPageShellClass}>
      <div className={adminHeaderCardClass}>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-none bg-blue-100">
              <BookOpen className="h-6 w-6 text-blue-700" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">{text.title}</h1>
              <p className="text-sm text-slate-500">{text.desc}</p>
            </div>
          </div>
          <div className={adminHeaderActionsClass}>
            <button onClick={() => loadAll()} className={adminSecondaryButtonClass} disabled={isLoading}>
              <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
              {text.refresh}
            </button>
            <button
              onClick={handleExportRegistrations}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-none bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
              disabled={!registrations.length || isExporting}
            >
              <Download className={`h-4 w-4 ${isExporting ? 'animate-pulse' : ''}`} />
              {isExporting ? (language === 'cn' ? '正在导出...' : 'Exporting...') : text.export}
            </button>
          </div>
        </div>
      </div>

      {/* 弹窗提示 */}
      {error && (
        <AlertDialog
          type="error"
          message={error}
          onClose={() => setError(null)}
        />
      )}
      {success && (
        <AlertDialog
          type="success"
          message={success}
          onClose={() => setSuccess(null)}
        />
      )}

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          icon={<BookOpen className="h-5 w-5" />}
          label={text.courses}
          value={counts.courses}
          onClick={() => openTab('courses')}
        />
        <StatCard
          icon={<ClipboardList className="h-5 w-5" />}
          label={text.registrations}
          value={counts.registrations}
          onClick={() => { setStatusFilter('all'); openTab('registrations'); }}
        />
        <StatCard
          icon={<CalendarDays className="h-5 w-5" />}
          label={text.pending}
          value={counts.pending}
          onClick={() => { setStatusFilter('1'); openTab('registrations'); }}
        />
        <StatCard
          icon={<CheckCircle className="h-5 w-5" />}
          label={reviewLabels['2']}
          value={counts.approved}
          onClick={() => { setStatusFilter('2'); openTab('registrations'); }}
        />
      </div>

      <div className={adminSegmentClass}>
        <button onClick={() => openTab('courses')} className={adminSegmentButton(tab === 'courses')}>
          {text.courses}
        </button>
        <button onClick={() => openTab('registrations')} className={adminSegmentButton(tab === 'registrations')}>
          {text.registrations}
        </button>
        <button onClick={() => openTab('submissions')} className={adminSegmentButton(tab === 'submissions')}>
          {text.submissions}
        </button>
      </div>

      {tab === 'courses' ? (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-[360px_minmax(0,1fr)]">
          <section className="rounded-none border border-slate-200 bg-white">
            <div className="flex items-center justify-between border-b border-slate-200 p-4">
              <h2 className="text-lg font-semibold text-slate-900">{text.courses}</h2>
              <button type="button" onClick={startNewCourse} className={adminSecondaryButtonClass}>
                <Plus className="h-4 w-4" />
                {text.newCourse}
              </button>
            </div>
            <div className="max-h-[620px] overflow-y-auto p-3">
              {courses.length ? (
                <div className="space-y-2">
                  {courses.map((course) => (
                    <button
                      key={course.id}
                      type="button"
                      onClick={() => selectCourse(course.id)}
                      className={`w-full rounded-none border p-4 text-left transition ${
                        selectedCourseId === course.id ? 'border-blue-400 bg-blue-50' : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      <div className="font-semibold text-slate-900">{course.name}</div>
                      <div className="mt-2 text-xs text-slate-500">
                        {formatDateTime(course.startDate, locale)} / {course.location || '-'}
                      </div>
                      <div className="mt-2 flex flex-wrap gap-2 text-xs">
                        <span className="rounded-none bg-slate-100 px-2 py-1 text-slate-600">
                          {course.scheduleCount || 0} {language === 'cn' ? '个日程' : 'schedules'}
                        </span>
                        <span className="rounded-none bg-slate-100 px-2 py-1 text-slate-600">
                          {course.materialCount || 0} {language === 'cn' ? '个资料' : 'materials'}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="py-16 text-center text-sm text-slate-500">{text.noCourse}</div>
              )}
            </div>
          </section>

          <section className="space-y-6">
            <div className="rounded-none border border-slate-200 bg-white p-5">
              <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">{text.courseInfo}</h2>
                  <p className="text-sm text-slate-500">
                    {selectedCourseId ? `#${selectedCourseId}` : language === 'cn' ? '创建新的培训课程' : 'Create a new training course'}
                  </p>
                </div>
                {selectedCourseId ? (
                  <button type="button" onClick={handleDeleteCourse} className={adminDangerButtonClass}>
                    <Trash2 className="h-4 w-4" />
                    {text.deleteCourse}
                  </button>
                ) : null}
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <Field label={language === 'cn' ? '课程名称' : 'Course Name'} required>
                  <input value={courseForm.name} onChange={(e) => setCourseForm({ ...courseForm, name: e.target.value })} className={inputClass} />
                </Field>
                <Field label={language === 'cn' ? '授课教师' : 'Teachers'}>
                  <input value={courseForm.teachers} onChange={(e) => setCourseForm({ ...courseForm, teachers: e.target.value })} className={inputClass} />
                </Field>
                <Field label={language === 'cn' ? '课程地点' : 'Location'}>
                  <input value={courseForm.location} onChange={(e) => setCourseForm({ ...courseForm, location: e.target.value })} className={inputClass} />
                </Field>
                <Field label={language === 'cn' ? '人数上限' : 'Capacity'}>
                  <input type="number" min={0} value={courseForm.numberLimit} onChange={(e) => setCourseForm({ ...courseForm, numberLimit: e.target.value })} className={inputClass} />
                </Field>
                <Field label={language === 'cn' ? '课程开始时间' : 'Course Start'}>
                  <DateTimePicker
                    value={courseForm.startDate}
                    onChange={(v) => setCourseForm({ ...courseForm, startDate: v || '' })}
                    language={language}
                  />
                </Field>
                <Field label={language === 'cn' ? '课程结束时间' : 'Course End'}>
                  <DateTimePicker
                    value={courseForm.endDate}
                    onChange={(v) => setCourseForm({ ...courseForm, endDate: v || '' })}
                    language={language}
                  />
                </Field>
                <Field label={language === 'cn' ? '报名开始时间' : 'Registration Start'}>
                  <DateTimePicker
                    value={courseForm.registerStartDate}
                    onChange={(v) => setCourseForm({ ...courseForm, registerStartDate: v || '' })}
                    language={language}
                  />
                </Field>
                <Field label={language === 'cn' ? '报名结束时间' : 'Registration End'}>
                  <DateTimePicker
                    value={courseForm.registerEndDate}
                    onChange={(v) => setCourseForm({ ...courseForm, registerEndDate: v || '' })}
                    language={language}
                  />
                </Field>
              </div>

              <Field label={language === 'cn' ? '课程描述' : 'Description'} className="mt-4">
                <textarea value={courseForm.description} onChange={(e) => setCourseForm({ ...courseForm, description: e.target.value })} className={textareaClass} />
              </Field>

              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <Field label={language === 'cn' ? '授课形式' : 'Delivery Format'}>
                  <input value={courseForm.deliveryFormat} onChange={(e) => setCourseForm({ ...courseForm, deliveryFormat: e.target.value })} className={inputClass} />
                </Field>
                <Field label={language === 'cn' ? '招生对象' : 'Target Audience'}>
                  <textarea value={courseForm.targetAudience} onChange={(e) => setCourseForm({ ...courseForm, targetAudience: e.target.value })} className={textareaClass} />
                </Field>
                <Field label={language === 'cn' ? '课程主要内容' : 'Main Content'}>
                  <textarea value={courseForm.mainContent} onChange={(e) => setCourseForm({ ...courseForm, mainContent: e.target.value })} className={`${textareaClass} min-h-[160px]`} />
                </Field>
                <Field label={language === 'cn' ? '学习任务' : 'Learning Tasks'}>
                  <textarea value={courseForm.learningTasks} onChange={(e) => setCourseForm({ ...courseForm, learningTasks: e.target.value })} className={`${textareaClass} min-h-[160px]`} />
                </Field>
                <Field label={language === 'cn' ? '费用说明' : 'Fees'}>
                  <textarea value={courseForm.feeDescription} onChange={(e) => setCourseForm({ ...courseForm, feeDescription: e.target.value })} className={textareaClass} />
                </Field>
                <Field label={language === 'cn' ? '申请与录取说明' : 'Application and Admission'}>
                  <textarea value={courseForm.admissionNotice} onChange={(e) => setCourseForm({ ...courseForm, admissionNotice: e.target.value })} className={textareaClass} />
                </Field>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
                <label className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700">
                  <input
                    type="checkbox"
                    checked={courseForm.online}
                    onChange={(e) => setCourseForm({ ...courseForm, online: e.target.checked })}
                    className="h-4 w-4 accent-blue-600"
                  />
                  {language === 'cn' ? '线上课程' : 'Online Course'}
                </label>
                <button type="button" onClick={handleSaveCourse} disabled={isCourseSaving} className={adminPrimaryButtonClass}>
                  <Save className="h-4 w-4" />
                  {isCourseSaving ? (language === 'cn' ? '保存中...' : 'Saving...') : selectedCourseId ? text.saveCourse : text.createCourse}
                </button>
              </div>
            </div>

            <div className="rounded-none border border-slate-200 bg-white p-5">
              <div className="mb-5 flex items-center justify-between">
                <h2 className="text-lg font-semibold text-slate-900">{text.schedule}</h2>
                <span className="text-sm text-slate-500">{selectedCourse?.schedules.length || 0}</span>
              </div>

              {selectedCourseId ? (
                <>
                  <div className="grid gap-4 md:grid-cols-2">
                    <Field label={language === 'cn' ? '日程主题' : 'Schedule Topic'} required>
                      <input value={scheduleForm.title} onChange={(e) => setScheduleForm({ ...scheduleForm, title: e.target.value })} className={inputClass} />
                    </Field>
                    <Field label={language === 'cn' ? '授课教师' : 'Teachers'}>
                      <input value={scheduleForm.teachers} onChange={(e) => setScheduleForm({ ...scheduleForm, teachers: e.target.value })} className={inputClass} />
                    </Field>
                    <Field label={language === 'cn' ? '地点' : 'Location'}>
                      <input value={scheduleForm.location} onChange={(e) => setScheduleForm({ ...scheduleForm, location: e.target.value })} className={inputClass} />
                    </Field>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Field label={language === 'cn' ? '开始' : 'Start'}>
                        <DateTimePicker
                          value={scheduleForm.startTime}
                          onChange={(v) => setScheduleForm({ ...scheduleForm, startTime: v || '' })}
                          language={language}
                        />
                      </Field>
                      <Field label={language === 'cn' ? '结束' : 'End'}>
                        <DateTimePicker
                          value={scheduleForm.endTime}
                          onChange={(v) => setScheduleForm({ ...scheduleForm, endTime: v || '' })}
                          language={language}
                        />
                      </Field>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap justify-end gap-3">
                    <button type="button" onClick={() => { setScheduleForm(emptyScheduleForm); setEditingScheduleId(null); }} className={adminSecondaryButtonClass}>
                      {text.resetSchedule}
                    </button>
                    <button type="button" onClick={handleSaveSchedule} disabled={isScheduleSaving} className={adminPrimaryButtonClass}>
                      <FilePlus2 className="h-4 w-4" />
                      {isScheduleSaving ? (language === 'cn' ? '保存中...' : 'Saving...') : editingScheduleId ? text.saveSchedule : text.addSchedule}
                    </button>
                  </div>

                  <div className="mt-6 divide-y divide-slate-100 rounded-none border border-slate-200">
                    {selectedCourse?.schedules.length ? selectedCourse.schedules.map((schedule) => (
                      <div key={schedule.id} className="flex flex-col gap-3 px-4 py-3 md:flex-row md:items-center md:justify-between">
                        <div>
                          <div className="font-semibold text-slate-900">{schedule.title || '-'}</div>
                          <div className="mt-1 text-sm text-slate-500">
                            {formatDateTime(schedule.startTime, locale)} - {formatDateTime(schedule.endTime, locale)}
                          </div>
                          <div className="mt-1 text-xs text-slate-400">
                            {[schedule.teachers, schedule.location].filter(Boolean).join(' / ') || '-'}
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <button type="button" onClick={() => editSchedule(schedule)} className={adminIconButtonClass}>
                            <Edit3 className="h-4 w-4" />
                          </button>
                          <button type="button" onClick={() => handleDeleteSchedule(schedule)} className={adminIconDangerButtonClass}>
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    )) : (
                      <div className="px-4 py-8 text-center text-sm text-slate-500">
                        {language === 'cn' ? '暂无课程日程' : 'No schedules yet'}
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <div className="rounded-none bg-slate-50 px-4 py-8 text-center text-sm text-slate-500">
                  {language === 'cn' ? '保存课程后可维护日程' : 'Save a course before editing schedules'}
                </div>
              )}
            </div>

            <div className="rounded-none border border-slate-200 bg-white p-5">
              <div className="mb-5 flex items-center justify-between">
                <h2 className="text-lg font-semibold text-slate-900">{text.materials}</h2>
                <span className="text-sm text-slate-500">{selectedCourse?.materials.length || 0}</span>
              </div>
              {selectedCourseId ? (
                <>
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-none border border-dashed border-blue-300 bg-blue-50 px-4 py-3 text-sm font-medium text-blue-700">
                      <UploadCloud className="h-4 w-4 flex-shrink-0" />
                      <span className="truncate">{materialFile?.name || (language === 'cn' ? '选择课程资料文件' : 'Choose course material')}</span>
                      <input type="file" className="hidden" onChange={(e) => setMaterialFile(e.target.files?.[0] || null)} />
                    </label>
                    <button type="button" onClick={handleUploadMaterial} disabled={!materialFile || isMaterialUploading} className={adminPrimaryButtonClass}>
                      <UploadCloud className="h-4 w-4" />
                      {isMaterialUploading ? (language === 'cn' ? '上传中...' : 'Uploading...') : (language === 'cn' ? '上传资料' : 'Upload')}
                    </button>
                  </div>
                  <div className="mt-5 divide-y divide-slate-100 rounded-none border border-slate-200">
                    {selectedCourse?.materials.length ? selectedCourse.materials.map((material) => (
                      <div key={material.id} className="flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="min-w-0">
                          <div className="truncate font-semibold text-slate-900">{material.name}</div>
                          <div className="mt-1 text-xs text-slate-500">{material.format || 'FILE'} · {formatDateTime(material.uploadTime, locale)} · {formatFileSize(material.fileSize)}</div>
                        </div>
                        <div className="flex gap-2">
                          <button type="button" onClick={() => handleDownloadMaterial(material)} className={adminIconButtonClass}><Download className="h-4 w-4" /></button>
                          <button type="button" onClick={() => handleDeleteMaterial(material)} className={adminIconDangerButtonClass}><Trash2 className="h-4 w-4" /></button>
                        </div>
                      </div>
                    )) : <div className="px-4 py-8 text-center text-sm text-slate-500">{language === 'cn' ? '暂无课程资料' : 'No materials yet'}</div>}
                  </div>
                </>
              ) : <div className="rounded-none bg-slate-50 px-4 py-8 text-center text-sm text-slate-500">{language === 'cn' ? '保存课程后可上传资料' : 'Save a course before uploading materials'}</div>}
            </div>
          </section>
        </div>
      ) : tab === 'registrations' ? (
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
      ) : (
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
      )}
    </div>
  );
};

const getReviewDisplayStatus = (status?: string | null): ReviewDisplayStatus => {
  if (status === '2') return '2';
  if (status === '-1') return '-1';
  return '1';
};

const courseToForm = (course: TrainingCourseDetail): CourseForm => ({
  name: course.name || '',
  description: course.description || '',
  deliveryFormat: course.deliveryFormat || '',
  targetAudience: course.targetAudience || '',
  mainContent: course.mainContent || '',
  learningTasks: course.learningTasks || '',
  feeDescription: course.feeDescription || '',
  admissionNotice: course.admissionNotice || '',
  startDate: toDateTimeInput(course.startDate),
  endDate: toDateTimeInput(course.endDate),
  registerStartDate: toDateTimeInput(course.registerStartDate),
  registerEndDate: toDateTimeInput(course.registerEndDate),
  location: course.location || '',
  online: Boolean(course.online),
  numberLimit: course.numberLimit == null ? '' : String(course.numberLimit),
  teachers: course.teachers || '',
});

const courseFormToRequest = (form: CourseForm): TrainingCourseRequest => ({
  name: form.name.trim(),
  description: clean(form.description),
  deliveryFormat: clean(form.deliveryFormat),
  targetAudience: clean(form.targetAudience),
  mainContent: clean(form.mainContent),
  learningTasks: clean(form.learningTasks),
  feeDescription: clean(form.feeDescription),
  admissionNotice: clean(form.admissionNotice),
  startDate: clean(form.startDate),
  endDate: clean(form.endDate),
  registerStartDate: clean(form.registerStartDate),
  registerEndDate: clean(form.registerEndDate),
  location: clean(form.location),
  online: form.online,
  numberLimit: form.numberLimit.trim() ? Number(form.numberLimit) : null,
  teachers: clean(form.teachers),
});

const scheduleFormToRequest = (form: ScheduleForm): TrainingCourseScheduleRequest => ({
  title: form.title.trim(),
  teachers: clean(form.teachers),
  location: clean(form.location),
  startTime: clean(form.startTime),
  endTime: clean(form.endTime),
});

const formatFileSize = (size?: number | null) => {
  if (!size || size <= 0) return '-';
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / 1024 / 1024).toFixed(1)} MB`;
};


const StatCard = ({ icon, label, value, onClick }: { icon: React.ReactNode; label: string; value: number; onClick?: () => void }) => (
  <button
    type="button"
    onClick={onClick}
    className="rounded-none border border-slate-200 bg-white p-4 text-left transition hover:border-blue-300 hover:bg-blue-50/40 hover:shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-200"
  >
    <div className="flex items-center justify-between">
      <div className="text-sm text-slate-500">{label}</div>
      <div className="text-slate-400">{icon}</div>
    </div>
    <div className="mt-2 text-2xl font-bold text-slate-900">{value}</div>
  </button>
);

const Field = ({
  label,
  required,
  className = '',
  children,
}: {
  label: string;
  required?: boolean;
  className?: string;
  children: React.ReactNode;
}) => (
  <label className={`block ${className}`}>
    <span className="mb-1.5 block text-sm font-semibold text-slate-700">
      {label}{required ? <span className="text-rose-600"> *</span> : null}
    </span>
    {children}
  </label>
);

const Detail = ({ label, value, className = '' }: { label: string; value: string; className?: string }) => (
  <div className={className}>
    <div className="mb-1 text-xs font-medium uppercase tracking-wide text-slate-400">{label}</div>
    <div className="whitespace-pre-wrap rounded-none bg-slate-50 px-3 py-2 text-slate-800">{value}</div>
  </div>
);
