import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CalendarDays,
  CircleDollarSign,
  ClipboardCheck,
  Clock,
  MapPin,
  Monitor,
  UserRound,
  UserPlus,
  Users,
} from 'lucide-react';
import { TrainingCourse, TrainingCourseDetail } from '../../services/trainingService';

interface TrainingIntroProps {
  language: 'cn' | 'en';
  courses: TrainingCourse[];
  selectedCourse: TrainingCourseDetail | null;
  isLoading: boolean;
  isDetailLoading: boolean;
  loadError: string;
  detailError: string;
  onOpenCourse: (id: number) => void;
  onRegister: (id: number) => void;
  onReviewRegistration: (id: number) => void;
  onManageCourse: (id: number) => void;
  registrationStatus: string | null;
  onBack: () => void;
}

const labels = {
  cn: {
    eyebrow: '培训课程',
    title: '面向陆面模式与陆气相互作用研究的课程',
    subtitle: '课程信息直接来自培训课程表，包含课程时间、报名时间、授课地点、人数上限、日程安排和资料文件。',
    loading: '正在加载课程数据...',
    empty: '暂无培训课程。',
    details: '查看详情',
    online: '线上',
    offline: '线下',
    hybrid: '混合',
    teachers: '授课教师',
    location: '课程地点',
    limit: '人数上限',
    schedule: '课程安排',
    courseTime: '课程时间',
    registerTime: '报名时间',
    back: '返回课程列表',
    noSchedule: '暂无课程安排。',
    people: '人',
    targetAudience: '招生对象',
    mainContent: '课程主要内容',
    learningTasks: '学习任务',
    feeDescription: '费用说明',
    admissionNotice: '申请与录取',
  },
  en: {
    eyebrow: 'Training Courses',
    title: 'Courses for land surface modeling and land-atmosphere research',
    subtitle: 'Course data now comes from the training tables, including course dates, registration dates, location, capacity, schedules, and materials.',
    loading: 'Loading courses...',
    empty: 'No training courses yet.',
    details: 'View details',
    online: 'Online',
    offline: 'On site',
    hybrid: 'Hybrid',
    teachers: 'Instructors',
    location: 'Location',
    limit: 'Capacity',
    schedule: 'Schedule',
    courseTime: 'Course dates',
    registerTime: 'Registration',
    back: 'Back to courses',
    noSchedule: 'No schedule yet.',
    people: 'people',
    targetAudience: 'Target Audience',
    mainContent: 'Course Content',
    learningTasks: 'Learning Tasks',
    feeDescription: 'Fees',
    admissionNotice: 'Application and Admission',
  },
};

const courseCoverImages = [
  '/images/dataset-cover-1.jpg',
  '/images/dataset-cover-2.jpg',
  '/images/dataset-cover-3.jpg',
  '/images/dataset-cover-4.jpg',
];

const formatDate = (value?: string | null, language: 'cn' | 'en' = 'cn') => {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(language === 'cn' ? 'zh-CN' : 'en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(date);
};

const formatScheduleDate = (value?: string | null, language: 'cn' | 'en' = 'cn') => {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(language === 'cn' ? 'zh-CN' : 'en-US', {
    month: 'short',
    day: 'numeric',
    weekday: 'short',
  }).format(date);
};

const formatScheduleTime = (value?: string | null, language: 'cn' | 'en' = 'cn') => {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(language === 'cn' ? 'zh-CN' : 'en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date);
};

const formatRange = (start?: string | null, end?: string | null, language: 'cn' | 'en' = 'cn') => {
  const startText = formatDate(start, language);
  const endText = formatDate(end, language);
  if (startText === '-' && endText === '-') return '-';
  if (startText === endText || endText === '-') return startText;
  if (startText === '-') return endText;
  return `${startText} - ${endText}`;
};

const getModeLabel = (course: TrainingCourse, language: 'cn' | 'en') => {
  const text = labels[language];
  if (course.online && course.location?.includes('+')) return text.hybrid;
  return course.online ? text.online : text.offline;
};

const hasExplicitScheduleTime = (value?: string | null) => {
  if (!value) return false;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return true;
  return date.getHours() !== 0 || date.getMinutes() !== 0 || date.getSeconds() !== 0;
};

const CourseDetailCard: React.FC<{
  title: string;
  content?: string | null;
  icon: React.ReactNode;
  accentClass: string;
}> = ({ title, content, icon, accentClass }) => {
  if (!content) return null;
  const lines = content.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  return (
    <article className="h-full rounded-none border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center gap-3">
        <span className={`flex h-10 w-10 items-center justify-center rounded-none ${accentClass}`}>{icon}</span>
        <h2 className="text-lg font-bold text-slate-950">{title}</h2>
      </div>
      {lines.length > 1 ? (
        <ul className="mt-4 space-y-2.5 text-sm leading-6 text-slate-700">
          {lines.map((line, index) => (
            <li key={`${line}-${index}`} className="flex gap-3">
              <span className="mt-2 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-sky-500" />
              <span>{line}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-4 whitespace-pre-line text-sm leading-6 text-slate-700">{content}</p>
      )}
    </article>
  );
};

export const TrainingIntro: React.FC<TrainingIntroProps> = ({
  language,
  courses,
  selectedCourse,
  isLoading,
  isDetailLoading,
  loadError,
  detailError,
  onOpenCourse,
  onRegister,
  onReviewRegistration,
  onManageCourse,
  registrationStatus,
  onBack,
}) => {
  const text = labels[language];

  if (isDetailLoading) {
    return (
      <div className="rounded-none border border-slate-200 bg-white px-6 py-10 text-center text-sm text-slate-500 shadow-sm">
        {text.loading}
      </div>
    );
  }

  if (selectedCourse) {
    const hasRegistration = registrationStatus !== null;
    const modeLabel = getModeLabel(selectedCourse, language);
    const hasCourseDetails = Boolean(
      selectedCourse.targetAudience
      || selectedCourse.mainContent
      || selectedCourse.learningTasks
      || selectedCourse.feeDescription
      || selectedCourse.admissionNotice
    );
    return (
      <div className="space-y-6">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 rounded-none border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 transition hover:border-slate-400 hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" />
          {text.back}
        </button>

        {detailError ? (
          <div className="rounded-none border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-700">{detailError}</div>
        ) : null}

        <section className="rounded-none border border-slate-200 bg-white p-6 shadow-sm lg:p-8">
          <div className="max-w-4xl">
            <div>
              <div className="mb-4 inline-flex items-center gap-2 rounded-none border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-700">
                <BookOpen className="h-3.5 w-3.5" />
                {text.eyebrow}
              </div>
              <h1 className="text-3xl font-bold tracking-tight text-slate-950 md:text-4xl">{selectedCourse.name}</h1>
              {selectedCourse.description ? (
                <p className="mt-4 max-w-3xl text-base leading-7 text-slate-600">{selectedCourse.description}</p>
              ) : null}
              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-stretch">
                <button
                  type="button"
                  onClick={() => {
                    if (registrationStatus === '2') {
                      onManageCourse(selectedCourse.id);
                    } else if (hasRegistration) {
                      onReviewRegistration(selectedCourse.id);
                    } else {
                      onRegister(selectedCourse.id);
                    }
                  }}
                  className="inline-flex items-center gap-2 rounded-none bg-sky-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-sky-700"
                >
                  {hasRegistration ? <ClipboardCheck className="h-4 w-4" /> : <UserPlus className="h-4 w-4" />}
                  {registrationStatus === '2'
                    ? (language === 'cn' ? '课程管理' : 'Course Workspace')
                    : hasRegistration
                      ? (language === 'cn' ? '查看审核' : 'View Review')
                      : (language === 'cn' ? '前往报名' : 'Register')}
                </button>
                <div className="flex min-h-10 items-center gap-3 rounded-none border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm">
                  <CalendarDays className="h-4 w-4 shrink-0 text-sky-600" />
                  <span className="font-semibold text-slate-500">{text.courseTime}</span>
                  <span className="font-semibold tabular-nums text-slate-900">{formatRange(selectedCourse.startDate, selectedCourse.endDate, language)}</span>
                </div>
              </div>
            </div>
          </div>

          <div className={`mt-7 grid items-stretch gap-3 sm:grid-cols-2 ${selectedCourse.numberLimit ? 'xl:grid-cols-5' : 'xl:grid-cols-4'}`}>
            <div className="h-full rounded-none border border-slate-200 px-4 py-4">
              <CalendarDays className="mb-3 h-5 w-5 text-violet-600" />
              <div className="text-xs font-semibold text-slate-500">{text.registerTime}</div>
              <div className="mt-1 text-sm font-semibold tabular-nums leading-6 text-slate-900">{formatRange(selectedCourse.registerStartDate, selectedCourse.registerEndDate, language)}</div>
            </div>
            <div className="h-full rounded-none border border-slate-200 px-4 py-4">
              <UserRound className="mb-3 h-5 w-5 text-sky-600" />
              <div className="text-xs font-semibold text-slate-500">{text.teachers}</div>
              <div className="mt-1 text-sm font-semibold leading-6 text-slate-900">{selectedCourse.teachers || '-'}</div>
            </div>
            <div className="h-full rounded-none border border-slate-200 px-4 py-4">
              <MapPin className="mb-3 h-5 w-5 text-emerald-600" />
              <div className="text-xs font-semibold text-slate-500">{text.location}</div>
              <div className="mt-1 text-sm font-semibold leading-6 text-slate-900">{selectedCourse.location || '-'}</div>
            </div>
            {selectedCourse.numberLimit ? (
              <div className="h-full rounded-none border border-slate-200 px-4 py-4">
                <Users className="mb-3 h-5 w-5 text-amber-600" />
                <div className="text-xs font-semibold text-slate-500">{text.limit}</div>
                <div className="mt-1 text-sm font-semibold text-slate-900">{selectedCourse.numberLimit} {text.people}</div>
              </div>
            ) : null}
            <div className="h-full rounded-none border border-slate-200 px-4 py-4">
              <Monitor className="mb-3 h-5 w-5 text-slate-700" />
              <div className="text-xs font-semibold text-slate-500">{language === 'cn' ? '举办形式' : 'Mode'}</div>
              <div className="mt-1 text-sm font-semibold text-slate-900">{selectedCourse.deliveryFormat || modeLabel}</div>
            </div>
          </div>
        </section>

        {hasCourseDetails ? (
          <section className="grid items-stretch gap-5 lg:grid-cols-2">
            <CourseDetailCard
              title={text.targetAudience}
              content={selectedCourse.targetAudience}
              icon={<Users className="h-5 w-5" />}
              accentClass="bg-emerald-50 text-emerald-700"
            />
            <CourseDetailCard
              title={text.mainContent}
              content={selectedCourse.mainContent}
              icon={<BookOpen className="h-5 w-5" />}
              accentClass="bg-cyan-50 text-cyan-700"
            />
            <CourseDetailCard
              title={text.learningTasks}
              content={selectedCourse.learningTasks}
              icon={<ClipboardCheck className="h-5 w-5" />}
              accentClass="bg-lime-50 text-lime-700"
            />
            <CourseDetailCard
              title={text.feeDescription}
              content={selectedCourse.feeDescription}
              icon={<CircleDollarSign className="h-5 w-5" />}
              accentClass="bg-amber-50 text-amber-700"
            />
            <CourseDetailCard
              title={text.admissionNotice}
              content={selectedCourse.admissionNotice}
              icon={<CalendarDays className="h-5 w-5" />}
              accentClass="bg-violet-50 text-violet-700"
            />
          </section>
        ) : null}

        <section>
          <div className="rounded-none border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 px-5 py-4">
              <h2 className="text-lg font-bold text-slate-950">{text.schedule}</h2>
            </div>
            <div className="p-4 sm:p-5">
              {selectedCourse.schedules.length ? (
                <div className="hidden grid-cols-[140px_minmax(0,1fr)_100px_100px] gap-5 border-b border-slate-200 px-4 pb-3 text-xs font-semibold text-slate-500 sm:grid">
                  <span>{language === 'cn' ? '日期' : 'Date'}</span>
                  <span>{language === 'cn' ? '课程主题' : 'Topic'}</span>
                  <span>{language === 'cn' ? '开始时间' : 'Start'}</span>
                  <span>{language === 'cn' ? '结束时间' : 'End'}</span>
                </div>
              ) : null}
              <div className="divide-y divide-slate-200">
              {selectedCourse.schedules.length ? selectedCourse.schedules.map((schedule) => (
                <div
                  key={schedule.id}
                  className="grid gap-4 py-4 sm:grid-cols-[140px_minmax(0,1fr)_100px_100px] sm:items-center sm:gap-5 sm:px-4"
                >
                  <div>
                    <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                      <CalendarDays className="h-4 w-4 text-sky-600" />
                      {formatScheduleDate(schedule.startTime, language)}
                    </div>
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-base font-bold leading-6 text-slate-950">{schedule.title || '-'}</h3>
                    <div className="mt-2 grid gap-2 text-sm leading-5 text-slate-600 lg:grid-cols-2">
                      <span className="flex min-w-0 items-center gap-2">
                        <UserRound className="h-4 w-4 flex-shrink-0 text-slate-400" />
                        <span className="truncate">{schedule.teachers || selectedCourse.teachers || '-'}</span>
                      </span>
                      <span className="flex min-w-0 items-center gap-2">
                        <MapPin className="h-4 w-4 flex-shrink-0 text-slate-400" />
                        <span className="truncate">{schedule.location || selectedCourse.location || '-'}</span>
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-sm font-semibold tabular-nums text-slate-700">
                    <Clock className="h-4 w-4 shrink-0 text-slate-400 sm:hidden" />
                    <span className="sm:hidden">{language === 'cn' ? '开始' : 'Start'}：</span>
                    <span>{hasExplicitScheduleTime(schedule.startTime) ? formatScheduleTime(schedule.startTime, language) : '-'}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm font-semibold tabular-nums text-slate-700">
                    <Clock className="h-4 w-4 shrink-0 text-slate-400 sm:hidden" />
                    <span className="sm:hidden">{language === 'cn' ? '结束' : 'End'}：</span>
                    <span>{schedule.endTime ? formatScheduleTime(schedule.endTime, language) : '-'}</span>
                  </div>
                </div>
              )) : (
                <div className="px-1 py-4 text-sm text-slate-500">{text.noSchedule}</div>
              )}
              </div>
            </div>
          </div>

        </section>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {loadError ? (
        <div className="rounded-none border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-700">{loadError}</div>
      ) : null}

      {isLoading ? (
        <div className="rounded-none border border-slate-200 bg-white px-6 py-10 text-center text-sm text-slate-500 shadow-sm">
          {text.loading}
        </div>
      ) : courses.length ? (
        <div className="space-y-4">
          {courses.map((course, index) => {
            const coverImage = courseCoverImages[index % courseCoverImages.length];
            return (
              <button
                key={course.id}
                type="button"
                onClick={() => onOpenCourse(course.id)}
                className="group flex w-full flex-col border border-slate-300 bg-white text-left transition hover:border-slate-500 hover:bg-slate-50 sm:min-h-[112px] sm:flex-row"
              >
                <div className="h-40 w-full flex-shrink-0 overflow-hidden bg-slate-100 sm:h-[112px] sm:w-[204px]">
                  <img
                    src={coverImage}
                    alt=""
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                    loading="lazy"
                  />
                </div>

                <div className="flex min-w-0 flex-1 flex-col px-5 py-3 sm:py-2.5">
                  <div className="flex min-w-0 items-start justify-between gap-4">
                    <h2 className="truncate text-[19px] font-bold leading-6 text-black transition group-hover:text-sky-800">
                      {course.name}
                    </h2>
                  </div>

                  {course.description ? (
                    <p className="mt-1 line-clamp-2 text-[15px] leading-6 text-slate-600">{course.description}</p>
                  ) : null}

                  <div className="mt-1 flex flex-wrap items-center gap-x-8 gap-y-1 text-[15px] leading-6 text-black">
                    <span>{formatRange(course.startDate, course.endDate, language)}</span>
                    <span>{course.location || '-'}</span>
                    <span>{getModeLabel(course, language)}</span>
                  </div>

                  <div className="mt-auto flex items-center justify-end pt-1 text-[15px] leading-6 text-black">
                    <span className="shrink-0 text-[15px] text-black transition group-hover:text-sky-800">
                      &gt;&gt;&gt;{text.details}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="rounded-none border border-slate-200 bg-white px-6 py-10 text-center text-sm text-slate-500 shadow-sm">
          {text.empty}
        </div>
      )}
    </div>
  );
};
