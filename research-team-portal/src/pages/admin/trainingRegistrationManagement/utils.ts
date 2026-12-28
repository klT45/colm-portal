import type { TrainingCourseRequest, TrainingCourseScheduleRequest } from '../../../services/adminTrainingService';
import type { TrainingCourseDetail } from '../../../services/trainingService';
import type { CourseForm, ReviewDisplayStatus, ScheduleForm, TrainingText } from './types';

export const emptyCourseForm: CourseForm = {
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

export const emptyScheduleForm: ScheduleForm = {
  title: '',
  teachers: '',
  location: '',
  startTime: '',
  endTime: '',
};

export const reviewFilterStatuses: ReviewDisplayStatus[] = ['1', '2', '-1'];

export const reviewClass: Record<ReviewDisplayStatus, string> = {
  '1': 'border-sky-200 bg-sky-50 text-sky-700',
  '2': 'border-emerald-200 bg-emerald-50 text-emerald-700',
  '-1': 'border-rose-200 bg-rose-50 text-rose-700',
};

export const inputClass =
  'w-full rounded-none border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100';
export const textareaClass = `${inputClass} min-h-[92px]`;

const clean = (value: string) => {
  const text = value.trim();
  return text ? text : null;
};

export const toDateTimeInput = (value?: string | null) => {
  if (!value) return '';
  return value.slice(0, 16);
};

export const formatDateTime = (value?: string | null, locale = 'zh-CN') => {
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

export const getReviewDisplayStatus = (status?: string | null): ReviewDisplayStatus => {
  if (status === '2') return '2';
  if (status === '-1') return '-1';
  return '1';
};

export const courseToForm = (course: TrainingCourseDetail): CourseForm => ({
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

export const courseFormToRequest = (form: CourseForm): TrainingCourseRequest => ({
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

export const scheduleFormToRequest = (form: ScheduleForm): TrainingCourseScheduleRequest => ({
  title: form.title.trim(),
  teachers: clean(form.teachers),
  location: clean(form.location),
  startTime: clean(form.startTime),
  endTime: clean(form.endTime),
});

export const formatFileSize = (size?: number | null) => {
  if (!size || size <= 0) return '-';
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / 1024 / 1024).toFixed(1)} MB`;
};

export const getTrainingText = (language: 'cn' | 'en'): TrainingText => ({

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
  });

export const getReviewLabels = (language: 'cn' | 'en'): Record<ReviewDisplayStatus, string> => ({

    '1': language === 'cn' ? '审核中' : 'In Review',
    '2': language === 'cn' ? '通过' : 'Approved',
    '-1': language === 'cn' ? '不通过' : 'Not Approved',
  });
