import { httpClient } from './httpClient';
import {
  TrainingAssignmentSubmission,
  TrainingCourse,
  TrainingCourseDetail,
  TrainingMaterial,
  TrainingCourseSchedule,
} from './trainingService';

export type TrainingReviewStatus = '-1' | '0' | '1' | '2' | '3';

export interface TrainingCourseRequest {
  name: string;
  description?: string | null;
  deliveryFormat?: string | null;
  targetAudience?: string | null;
  mainContent?: string | null;
  learningTasks?: string | null;
  feeDescription?: string | null;
  admissionNotice?: string | null;
  startDate?: string | null;
  endDate?: string | null;
  registerStartDate?: string | null;
  registerEndDate?: string | null;
  location?: string | null;
  online: boolean;
  numberLimit?: number | null;
  teachers?: string | null;
}

export interface TrainingCourseScheduleRequest {
  title: string;
  teachers?: string | null;
  location?: string | null;
  startTime?: string | null;
  endTime?: string | null;
}

export interface AdminTrainingRegistration {
  id: number;
  courseId?: number | null;
  courseName?: string | null;
  name: string;
  gender?: '0' | '1' | '2' | string | null;
  email?: string | null;
  phone?: string | null;
  affiliation?: string | null;
  workStudyStep?: string | null;
  workStudyStepDesc?: string | null;
  hasGroup?: boolean | null;
  chiefResearcherNames?: string | null;
  linuxLevel?: number | null;
  hasSkilledProgramLanguage?: boolean | null;
  programLanguages?: string | null;
  whyRegister?: string | null;
  hasUsedModel?: boolean | null;
  researchDirection?: string | null;
  hasColmPlan?: boolean | null;
  colmPlan?: string | null;
  researchExperience?: string | null;
  reviewStatus?: TrainingReviewStatus | string | null;
  reviewMark?: string | null;
}

export interface UpdateTrainingReviewRequest {
  reviewStatus?: TrainingReviewStatus;
  reviewMark?: string | null;
}

export const adminTrainingService = {
  listCourses(): Promise<TrainingCourse[]> {
    return httpClient.get<TrainingCourse[]>('/admin/training/courses');
  },

  getCourse(id: number): Promise<TrainingCourseDetail> {
    return httpClient.get<TrainingCourseDetail>(`/admin/training/courses/${id}`);
  },

  createCourse(data: TrainingCourseRequest): Promise<TrainingCourseDetail> {
    return httpClient.post<TrainingCourseDetail>('/admin/training/courses', data);
  },

  updateCourse(id: number, data: TrainingCourseRequest): Promise<TrainingCourseDetail> {
    return httpClient.put<TrainingCourseDetail>(`/admin/training/courses/${id}`, data);
  },

  deleteCourse(id: number): Promise<void> {
    return httpClient.delete<void>(`/admin/training/courses/${id}`);
  },

  createSchedule(courseId: number, data: TrainingCourseScheduleRequest): Promise<TrainingCourseSchedule> {
    return httpClient.post<TrainingCourseSchedule>(`/admin/training/courses/${courseId}/schedules`, data);
  },

  updateSchedule(courseId: number, scheduleId: number, data: TrainingCourseScheduleRequest): Promise<TrainingCourseSchedule> {
    return httpClient.put<TrainingCourseSchedule>(`/admin/training/courses/${courseId}/schedules/${scheduleId}`, data);
  },

  deleteSchedule(courseId: number, scheduleId: number): Promise<void> {
    return httpClient.delete<void>(`/admin/training/courses/${courseId}/schedules/${scheduleId}`);
  },

  uploadMaterial(courseId: number, file: File): Promise<TrainingMaterial> {
    const formData = new FormData();
    formData.append('file', file);
    return httpClient.postForm<TrainingMaterial>(`/admin/training/courses/${courseId}/materials`, formData);
  },

  deleteMaterial(courseId: number, materialId: number): Promise<void> {
    return httpClient.delete<void>(`/admin/training/courses/${courseId}/materials/${materialId}`);
  },

  listSubmissions(courseId?: number): Promise<TrainingAssignmentSubmission[]> {
    return httpClient.get<TrainingAssignmentSubmission[]>('/admin/training/submissions', courseId ? { courseId: String(courseId) } : undefined);
  },

  deleteSubmission(submissionId: number): Promise<void> {
    return httpClient.delete<void>(`/admin/training/submissions/${submissionId}`);
  },

  async downloadFile(path: string): Promise<void> {
    const { blob, filename } = await httpClient.download(path);
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  },

  listRegistrations(courseId?: number): Promise<AdminTrainingRegistration[]> {
    return httpClient.get<AdminTrainingRegistration[]>('/admin/training/registrations', courseId ? { courseId: String(courseId) } : undefined);
  },

  exportRegistrations(filters: { courseId?: number; reviewStatus?: string; keyword?: string }): Promise<void> {
    const params = new URLSearchParams();
    if (filters.courseId != null) params.set('courseId', String(filters.courseId));
    if (filters.reviewStatus) params.set('reviewStatus', filters.reviewStatus);
    if (filters.keyword?.trim()) params.set('keyword', filters.keyword.trim());
    const query = params.toString();
    return this.downloadFile(`/admin/training/registrations/export${query ? `?${query}` : ''}`);
  },

  getRegistration(id: number): Promise<AdminTrainingRegistration> {
    return httpClient.get<AdminTrainingRegistration>(`/admin/training/registrations/${id}`);
  },

  updateRegistrationReview(id: number, data: UpdateTrainingReviewRequest): Promise<AdminTrainingRegistration> {
    return httpClient.patch<AdminTrainingRegistration>(`/admin/training/registrations/${id}/review`, data);
  },

  deleteRegistration(id: number): Promise<void> {
    return httpClient.delete<void>(`/admin/training/registrations/${id}`);
  },
};
