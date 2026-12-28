import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useSecondaryNav } from '../../contexts/SecondaryNavContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { trainingService, TrainingCourse, TrainingCourseDetail } from '../../services/trainingService';
import { RoutePath } from '../../types';
import { PageHero } from '../../components/ui/PageHero';
import { TrainingIntro } from './TrainingIntro';
import { useAuth } from '../../contexts/AuthContext';

export const TrainingClass: React.FC = () => {
  const { language } = useLanguage();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const params = useParams();
  const { activeKey, setActiveKey, setItems } = useSecondaryNav();
  const [courses, setCourses] = useState<TrainingCourse[]>([]);
  const [selectedCourse, setSelectedCourse] = useState<TrainingCourseDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDetailLoading, setIsDetailLoading] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [detailError, setDetailError] = useState('');
  const [registrationStatus, setRegistrationStatus] = useState<string | null>(null);
  const isFirstMount = useRef(true);

  const lang = language === 'en' ? 'en' : 'cn';
  const courseId = useMemo(() => {
    const raw = params.courseId;
    if (!raw) return null;
    const parsed = Number(raw);
    return Number.isFinite(parsed) ? parsed : null;
  }, [params.courseId]);

  useEffect(() => {
    setItems([
      { key: 'intro', label: 'training.tab.intro' },
      { key: 'download', label: 'training.tab.download' },
    ]);
    if (isFirstMount.current) {
      setActiveKey('intro');
      isFirstMount.current = false;
    }
  }, [setItems, setActiveKey]);

  useEffect(() => {
    if (activeKey === 'download') {
      navigate(RoutePath.TRAINING_DOWNLOAD);
    }
  }, [activeKey, courseId, navigate]);

  useEffect(() => {
    let cancelled = false;
    const loadCourses = async () => {
      setIsLoading(true);
      setLoadError('');
      try {
        const nextCourses = await trainingService.listCourses();
        if (!cancelled) {
          setCourses(Array.isArray(nextCourses) ? nextCourses : []);
        }
      } catch (error: any) {
        if (!cancelled) {
          setCourses([]);
          setLoadError(String(error?.message || (lang === 'cn' ? '课程数据加载失败。' : 'Failed to load courses.')));
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    loadCourses();
    return () => {
      cancelled = true;
    };
  }, [lang]);

  useEffect(() => {
    let cancelled = false;
    const loadDetail = async () => {
      if (!courseId) {
        setSelectedCourse(null);
        setDetailError('');
        setIsDetailLoading(false);
        setRegistrationStatus(null);
        return;
      }

      setIsDetailLoading(true);
      setDetailError('');
      try {
        const [detail, status] = await Promise.all([
          trainingService.getCourse(courseId),
          isAuthenticated ? trainingService.getMyRegistrationStatus(courseId) : Promise.resolve(null),
        ]);
        if (!cancelled) {
          setSelectedCourse(detail);
          setRegistrationStatus(status?.reviewStatus || null);
          setActiveKey('intro');
        }
      } catch (error: any) {
        if (!cancelled) {
          setSelectedCourse(null);
          setDetailError(String(error?.message || (lang === 'cn' ? '课程详情加载失败。' : 'Failed to load course detail.')));
        }
      } finally {
        if (!cancelled) {
          setIsDetailLoading(false);
        }
      }
    };

    loadDetail();
    return () => {
      cancelled = true;
    };
  }, [courseId, isAuthenticated, lang, setActiveKey]);

  const openCourse = (id: number) => {
    setActiveKey('intro');
    navigate(`${RoutePath.TRAINING_CLASS}/courses/${id}`);
  };

  const backToList = () => {
    setActiveKey('intro');
    navigate(RoutePath.TRAINING_CLASS);
  };

  const openRegistration = (id: number) => {
    navigate(`${RoutePath.TRAINING_CLASS}/courses/${id}/register`);
  };

  const openRegistrationReview = (id: number) => {
    navigate(`${RoutePath.TRAINING_CLASS}/courses/${id}/register?view=status`);
  };

  const openCourseManagement = (id: number) => {
    navigate(`${RoutePath.TRAINING_CLASS}/courses/${id}/manage`);
  };

  const showCourseListHero = !selectedCourse && !isDetailLoading;

  return (
    <div className="min-h-screen bg-slate-50">
      {showCourseListHero ? (
        <PageHero
          title={lang === 'cn' ? '培训班' : 'Training Programs'}
          subtitle={lang === 'cn'
            ? '面向陆面模式与陆气相互作用研究，提供课程安排、报名信息与培训资料。'
            : 'Courses for land surface modeling and land-atmosphere research, with schedules, registration details, and training materials.'}
        />
      ) : null}
      <div className="mx-auto max-w-7xl px-4 py-7 sm:px-6 lg:px-8 lg:py-9">
        <TrainingIntro
            language={lang}
            courses={courses}
            selectedCourse={selectedCourse}
            isLoading={isLoading}
            isDetailLoading={isDetailLoading}
            loadError={loadError}
            detailError={detailError}
            onOpenCourse={openCourse}
            onRegister={openRegistration}
            onReviewRegistration={openRegistrationReview}
            onManageCourse={openCourseManagement}
            registrationStatus={registrationStatus}
            onBack={backToList}
          />
      </div>
    </div>
  );
};
