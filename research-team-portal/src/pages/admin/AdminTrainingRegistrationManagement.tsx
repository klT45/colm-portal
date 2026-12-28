import React, { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useLanguage } from '../../contexts/LanguageContext';
import { adminTrainingService } from '../../services/adminTrainingService';
import type { AdminTrainingRegistration } from '../../services/adminTrainingService';
import type {
  TrainingAssignmentSubmission,
  TrainingCourse,
  TrainingCourseDetail,
  TrainingCourseSchedule,
  TrainingMaterial,
} from '../../services/trainingService';
import { adminPageShellClass } from './adminUi';
import type { CourseForm, MainTab, ReviewDisplayStatus, ScheduleForm } from './trainingRegistrationManagement/types';
import {
  courseFormToRequest,
  courseToForm,
  emptyCourseForm,
  emptyScheduleForm,
  getReviewDisplayStatus,
  getReviewLabels,
  getTrainingText,
  scheduleFormToRequest,
  toDateTimeInput,
} from './trainingRegistrationManagement/utils';
import { TrainingHeader } from './trainingRegistrationManagement/TrainingHeader';
import { CoursePanel } from './trainingRegistrationManagement/CoursePanel';
import { RegistrationPanel } from './trainingRegistrationManagement/RegistrationPanel';
import { SubmissionPanel } from './trainingRegistrationManagement/SubmissionPanel';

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

  const text = getTrainingText(language);
  const reviewLabels = getReviewLabels(language);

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
      <TrainingHeader
        error={error} success={success} language={language} isLoading={isLoading} isExporting={isExporting}
        registrations={registrations} text={text} counts={counts} reviewLabels={reviewLabels} tab={tab}
        loadAll={loadAll} handleExportRegistrations={handleExportRegistrations}
        setError={setError} setSuccess={setSuccess} openTab={openTab} setStatusFilter={setStatusFilter}
      />

      {tab === 'courses' ? (
        <CoursePanel
          courses={courses} selectedCourseId={selectedCourseId} selectedCourse={selectedCourse}
          courseForm={courseForm} scheduleForm={scheduleForm} editingScheduleId={editingScheduleId}
          materialFile={materialFile} isCourseSaving={isCourseSaving} isScheduleSaving={isScheduleSaving}
          isMaterialUploading={isMaterialUploading} language={language} locale={locale} text={text}
          startNewCourse={startNewCourse} selectCourse={selectCourse} setCourseForm={setCourseForm}
          setScheduleForm={setScheduleForm} setEditingScheduleId={setEditingScheduleId} setMaterialFile={setMaterialFile}
          handleDeleteCourse={handleDeleteCourse} handleSaveCourse={handleSaveCourse}
          handleSaveSchedule={handleSaveSchedule} editSchedule={editSchedule} handleDeleteSchedule={handleDeleteSchedule}
          handleUploadMaterial={handleUploadMaterial} handleDownloadMaterial={handleDownloadMaterial}
          handleDeleteMaterial={handleDeleteMaterial}
        />
      ) : tab === 'registrations' ? (
        <RegistrationPanel
          courses={courses} filteredRegistrations={filteredRegistrations} selectedRegistration={selectedRegistration}
          selectedRegistrationId={selectedRegistrationId} courseFilter={courseFilter} statusFilter={statusFilter}
          keyword={keyword} reviewMark={reviewMark} reviewLabels={reviewLabels} isLoading={isLoading}
          isExporting={isExporting} isReviewSaving={isReviewSaving} language={language} text={text}
          setCourseFilter={setCourseFilter} setStatusFilter={setStatusFilter} setKeyword={setKeyword}
          setReviewMark={setReviewMark} handleExportRegistrations={handleExportRegistrations}
          selectRegistration={selectRegistration} handleDeleteRegistration={handleDeleteRegistration}
          handleReview={handleReview}
        />
      ) : (
        <SubmissionPanel
          courses={courses} filteredSubmissions={filteredSubmissions} submissionCourseFilter={submissionCourseFilter}
          submissionKeyword={submissionKeyword} locale={locale} language={language} text={text}
          setSubmissionCourseFilter={setSubmissionCourseFilter} setSubmissionKeyword={setSubmissionKeyword}
          handleDownloadSubmission={handleDownloadSubmission} handleDeleteSubmission={handleDeleteSubmission}
        />
      )}
    </div>
  );
};
