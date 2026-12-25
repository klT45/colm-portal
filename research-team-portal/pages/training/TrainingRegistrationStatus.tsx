import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ClipboardCheck,
  Loader2,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import {
  trainingService,
  TrainingCourseDetail,
  TrainingRegistrationStatus as TrainingRegistrationStatusResult,
} from '../../services/trainingService';

interface TrainingRegistrationStatusProps {
  language: 'cn' | 'en';
  course: TrainingCourseDetail;
}

const labels = {
  cn: {
    title: '报名审核状态',
    subtitle: '以下内容来自当前登录账号提交的课程报名记录。',
    course: '报名课程',
    loading: '正在读取审核进度...',
    notFound: '当前账号尚未提交该课程的报名信息。',
    applicant: '申请人',
    registrationNo: '报名编号',
    reviewResult: '审核结果',
    remark: '审核备注',
    emptyRemark: '暂无备注',
    tip: '管理员审核后，状态和备注会同步更新。',
    statuses: {
      '0': {
        label: '审核中',
        desc: '报名已提交，管理员正在审核报名信息。',
      },
      '1': {
        label: '审核中',
        desc: '管理员正在核对报名信息。',
      },
      '2': {
        label: '通过',
        desc: '报名审核已通过，请留意后续通知。',
      },
      '3': {
        label: '审核中',
        desc: '管理员正在进一步确认报名信息。',
      },
      '-1': {
        label: '不通过',
        desc: '报名暂未通过，请查看审核备注或联系管理员。',
      },
      unknown: {
        label: '审核中',
        desc: '管理员正在确认报名信息。',
      },
    },
  },
  en: {
    title: 'Registration Review Status',
    subtitle: 'This review result belongs to the current signed-in account.',
    course: 'Course',
    loading: 'Loading review progress...',
    notFound: 'The current account has not submitted an application for this course.',
    applicant: 'Applicant',
    registrationNo: 'Registration No.',
    reviewResult: 'Review Result',
    remark: 'Review Note',
    emptyRemark: 'No note yet',
    tip: 'The status and note will update after the administrator reviews your application.',
    statuses: {
      '0': {
        label: 'In Review',
        desc: 'Your application has been submitted and is being reviewed.',
      },
      '1': {
        label: 'In Review',
        desc: 'The administrator is reviewing your application.',
      },
      '2': {
        label: 'Approved',
        desc: 'Your registration has been approved. Please watch for follow-up notices.',
      },
      '3': {
        label: 'In Review',
        desc: 'The administrator is confirming your application details.',
      },
      '-1': {
        label: 'Not Approved',
        desc: 'Your registration was not approved. Please check the review note or contact the administrator.',
      },
      unknown: {
        label: 'In Review',
        desc: 'The administrator is confirming your application details.',
      },
    },
  },
};

const getStatusStyle = (status: string) => {
  if (status === '2') {
    return {
      icon: ShieldCheck,
      badge: 'border-emerald-200 bg-emerald-50 text-emerald-700',
      iconWrap: 'bg-emerald-100 text-emerald-700',
      border: 'border-emerald-200',
    };
  }
  if (status === '-1') {
    return {
      icon: XCircle,
      badge: 'border-rose-200 bg-rose-50 text-rose-700',
      iconWrap: 'bg-rose-100 text-rose-700',
      border: 'border-rose-200',
    };
  }
  return {
    icon: Loader2,
    badge: 'border-sky-200 bg-sky-50 text-sky-700',
    iconWrap: 'bg-sky-100 text-sky-700',
    border: 'border-sky-200',
  };
};

export const TrainingRegistrationStatus: React.FC<TrainingRegistrationStatusProps> = ({
  language,
  course,
}) => {
  const text = labels[language];
  const [result, setResult] = useState<TrainingRegistrationStatusResult | null>(null);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setError('');
    trainingService.getMyRegistrationStatus(course.id)
      .then((nextResult) => {
        if (!cancelled) setResult(nextResult);
      })
      .catch((err: any) => {
        if (!cancelled) {
          setResult(null);
          setError(String(err?.message || 'Failed to load registration status'));
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [course.id]);

  const statusMeta = result
    ? text.statuses[result.reviewStatus as keyof typeof text.statuses] || text.statuses.unknown
    : null;
  const statusStyle = result ? getStatusStyle(result.reviewStatus) : null;
  const StatusIcon = statusStyle?.icon || Loader2;

  return (
    <div className="space-y-6">
      <section className="rounded-none border border-slate-200 bg-white p-6 shadow-sm lg:p-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-none bg-sky-100 text-sky-700">
              <ClipboardCheck className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-950 md:text-3xl">{text.title}</h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">{text.subtitle}</p>
            </div>
          </div>
          <div className="rounded-none border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
            {text.tip}
          </div>
        </div>

        <div className="mt-7 rounded-none border border-slate-200 bg-slate-50 px-4 py-3">
          <div className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-400">{text.course}</div>
          <div className="mt-1 font-semibold text-slate-900">{course.name}</div>
        </div>
      </section>

      {error ? (
        <div className="flex items-center gap-2 rounded-none border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-700">
          <AlertCircle className="h-4 w-4" />
          {error}
        </div>
      ) : null}

      {isLoading ? (
        <div className="flex items-center justify-center gap-2 rounded-none border border-slate-200 bg-white px-6 py-10 text-sm text-slate-500 shadow-sm">
          <Loader2 className="h-4 w-4 animate-spin" />
          {text.loading}
        </div>
      ) : null}

      {!isLoading && result && statusMeta && statusStyle ? (
        <section className={`rounded-none border bg-white p-6 shadow-sm ${statusStyle.border}`}>
          <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
            <div className="flex items-start gap-4">
              <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-none ${statusStyle.iconWrap}`}>
                <StatusIcon className={`h-6 w-6 ${result.reviewStatus !== '2' && result.reviewStatus !== '-1' ? 'animate-spin' : ''}`} />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <h2 className="text-xl font-bold text-slate-950">{statusMeta.label}</h2>
                  <span className={`inline-flex rounded-none border px-3 py-1 text-xs font-semibold ${statusStyle.badge}`}>
                    {text.reviewResult}
                  </span>
                </div>
                <p className="mt-2 text-sm leading-6 text-slate-600">{statusMeta.desc}</p>
              </div>
            </div>
            <div className="grid gap-2 text-sm text-slate-600 md:min-w-[240px]">
              <Detail label={text.registrationNo} value={`#${result.id}`} />
              <Detail label={text.applicant} value={result.name || '-'} />
              <Detail label={text.course} value={result.courseName || course.name || '-'} />
            </div>
          </div>

          <div className="mt-6 rounded-none border border-slate-200 bg-slate-50 px-4 py-4">
            <div className="text-sm font-semibold text-slate-700">{text.remark}</div>
            <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">
              {result.reviewMark || text.emptyRemark}
            </p>
          </div>
        </section>
      ) : null}

      {!isLoading && !result && !error ? (
        <div className="rounded-none border border-slate-200 bg-white px-6 py-10 text-center text-sm text-slate-500 shadow-sm">
          {text.notFound}
        </div>
      ) : null}
    </div>
  );
};

const Detail: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div>
    <div className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-400">{label}</div>
    <div className="mt-0.5 font-semibold text-slate-900">{value}</div>
  </div>
);
