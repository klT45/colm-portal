import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ClipboardCheck, FilePenLine } from 'lucide-react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { useSecondaryNav } from '../../contexts/SecondaryNavContext';
import { trainingService, TrainingCourseDetail } from '../../services/trainingService';
import { RoutePath } from '../../types';
import { TrainingRegistrationForm } from './TrainingRegistrationForm';
import { TrainingRegistrationStatus } from './TrainingRegistrationStatus';

export const TrainingRegistrationPage: React.FC = () => {
  const { language } = useLanguage();
  const { user } = useAuth();
  const { clear } = useSecondaryNav();
  const navigate = useNavigate();
  const params = useParams();
  const [searchParams] = useSearchParams();
  const [course, setCourse] = useState<TrainingCourseDetail | null>(null);
  const [view, setView] = useState<'form' | 'status'>('form');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const lang = language === 'en' ? 'en' : 'cn';
  const courseId = useMemo(() => Number(params.courseId), [params.courseId]);

  useEffect(() => {
    clear();
  }, [clear]);

  useEffect(() => {
    let cancelled = false;
    if (!Number.isFinite(courseId)) {
      setCourse(null);
      setError(lang === 'cn' ? '课程编号无效。' : 'Invalid course ID.');
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setCourse(null);
    setView(searchParams.get('view') === 'status' ? 'status' : 'form');
    setError('');
    trainingService.getCourse(courseId)
      .then((nextCourse) => {
        if (!cancelled) setCourse(nextCourse);
      })
      .catch((err: any) => {
        if (!cancelled) {
          setCourse(null);
          setError(String(err?.message || (lang === 'cn' ? '课程加载失败。' : 'Failed to load course.')));
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [courseId, lang, searchParams]);

  const backToCourse = () => navigate(`${RoutePath.TRAINING_CLASS}/courses/${courseId}`);

  if (isLoading) {
    return <div className="mx-auto max-w-5xl px-4 py-12 text-center text-sm text-slate-500">{lang === 'cn' ? '正在加载报名页面...' : 'Loading registration...'}</div>;
  }

  if (!course || !user) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12">
        <div className="rounded-none border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-700">{error || (lang === 'cn' ? '无法打开报名页面。' : 'Unable to open registration.')}</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-5xl px-4 py-7 sm:px-6 lg:px-8 lg:py-10">
        <button type="button" onClick={backToCourse} className="inline-flex items-center gap-2 rounded-none border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50">
          <ArrowLeft className="h-4 w-4" />
          {lang === 'cn' ? '返回课程详情' : 'Back to course'}
        </button>

        <header className="mt-5 rounded-none border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <div className="text-sm font-semibold text-sky-700">{lang === 'cn' ? '课程报名' : 'Course Registration'}</div>
              <h1 className="mt-2 text-2xl font-bold text-slate-950 sm:text-3xl">{course.name}</h1>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                {view === 'form'
                  ? (lang === 'cn' ? '请使用当前账号填写并提交报名信息。' : 'Complete and submit the application using your current account.')
                  : (lang === 'cn' ? '查看当前账号在本课程中的报名审核进度。' : 'View the review progress for the current account.')}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setView(view === 'form' ? 'status' : 'form')}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-none border border-sky-200 bg-sky-50 px-4 py-2.5 text-sm font-semibold text-sky-700 transition hover:bg-sky-100"
            >
              {view === 'form' ? <ClipboardCheck className="h-4 w-4" /> : <FilePenLine className="h-4 w-4" />}
              {view === 'form'
                ? (lang === 'cn' ? '查看我的审核进度' : 'View My Review Progress')
                : (lang === 'cn' ? '返回报名信息' : 'Back to Application')}
            </button>
          </div>
        </header>

        <main className="mt-6">
          {view === 'form' ? (
            <TrainingRegistrationForm course={course} language={lang} user={user} onOpenStatus={() => setView('status')} />
          ) : (
            <TrainingRegistrationStatus course={course} language={lang} />
          )}
        </main>
      </div>
    </div>
  );
};
