import { API_BASE_URL, httpClient } from './httpClient';

export interface TrainingCourse {
  id: number;
  name: string;
  description?: string | null;
  startDate?: string | null;
  endDate?: string | null;
  registerStartDate?: string | null;
  registerEndDate?: string | null;
  location?: string | null;
  online: boolean;
  numberLimit?: number | null;
  teachers?: string | null;
  scheduleCount?: number | null;
  materialCount?: number | null;
}

export interface TrainingCourseSchedule {
  id: number;
  title?: string | null;
  teachers?: string | null;
  location?: string | null;
  startTime?: string | null;
  endTime?: string | null;
}

export interface TrainingMaterial {
  id: number;
  courseId?: number | null;
  courseName?: string | null;
  name: string;
  path?: string | null;
  format?: string | null;
  downloadUrl: string;
  uploadTime?: string | null;
  fileSize?: number | null;
}

export interface TrainingCourseDetail extends TrainingCourse {
  deliveryFormat?: string | null;
  targetAudience?: string | null;
  mainContent?: string | null;
  learningTasks?: string | null;
  feeDescription?: string | null;
  admissionNotice?: string | null;
  schedules: TrainingCourseSchedule[];
  materials: TrainingMaterial[];
}

export interface TrainingRegistrationRequest {
  name: string;
  gender: '0' | '1' | '2';
  email: string;
  phone: string;
  affiliation: string;
  workStudyStep: '0' | '1' | '2' | '3' | '4' | '5';
  workStudyStepDesc?: string;
  hasGroup: boolean;
  chiefResearcherNames?: string;
  linuxLevel: number;
  hasSkilledProgramLanguage: boolean;
  programLanguages?: string;
  whyRegister: string;
  hasUsedModel: boolean;
  researchDirection: string;
  hasColmPlan: boolean;
  colmPlan?: string;
  researchExperience: string;
}

export interface TrainingRegistration {
  id: number;
  courseId: number;
  courseName?: string | null;
  name: string;
  reviewStatus: string;
}

export interface TrainingRegistrationStatus {
  id: number;
  courseId: number;
  courseName?: string | null;
  name: string;
  reviewStatus: string;
  reviewMark?: string | null;
  reviewAt?: string | null;
}

export interface TrainingAssignmentSubmission {
  id: number;
  courseId: number;
  courseName?: string | null;
  registrationId: number;
  userId: number;
  studentName: string;
  studentEmail?: string | null;
  assignmentName: string;
  originalFilename: string;
  fileType?: string | null;
  fileSize: number;
  submittedAt: string;
  downloadUrl: string;
}

export interface TrainingCourseWorkspace {
  course: TrainingCourseDetail;
  registration: TrainingRegistrationStatus;
  submissions: TrainingAssignmentSubmission[];
}

export const trainingService = {
  listCourses(): Promise<TrainingCourse[]> {
    return httpClient.get<TrainingCourse[]>('/training/courses');
  },

  getCourse(id: number): Promise<TrainingCourseDetail> {
    return httpClient.get<TrainingCourseDetail>(`/training/courses/${id}`);
  },

  listPublicMaterials(): Promise<TrainingMaterial[]> {
    return httpClient.get<TrainingMaterial[]>('/training/materials');
  },

  publicMaterialUrl(path: string, inline = false): string {
    return `${API_BASE_URL}${path}${inline ? '?inline=true' : ''}`;
  },

  fetchPublicMaterialFile(path: string): Promise<{ blob: Blob; filename: string }> {
    return httpClient.download(path);
  },

  createRegistration(courseId: number, data: TrainingRegistrationRequest): Promise<TrainingRegistration> {
    return httpClient.post<TrainingRegistration>(`/training/courses/${courseId}/registrations`, data);
  },

  getMyRegistrationStatus(courseId: number): Promise<TrainingRegistrationStatus | null> {
    return httpClient.get<TrainingRegistrationStatus | null>(`/training/courses/${courseId}/registrations/me/status`);
  },

  listMyRegistrations(): Promise<TrainingRegistrationStatus[]> {
    return httpClient.get<TrainingRegistrationStatus[]>('/training/registrations/me');
  },

  getCourseWorkspace(courseId: number): Promise<TrainingCourseWorkspace> {
    return httpClient.get<TrainingCourseWorkspace>(`/training/courses/${courseId}/workspace`);
  },

  submitAssignment(courseId: number, assignmentName: string, file: File): Promise<TrainingAssignmentSubmission> {
    const formData = new FormData();
    formData.append('assignmentName', assignmentName);
    formData.append('file', file);
    return httpClient.postForm<TrainingAssignmentSubmission>(`/training/courses/${courseId}/workspace/submissions`, formData);
  },

  deleteSubmission(courseId: number, submissionId: number): Promise<void> {
    return httpClient.delete<void>(`/training/courses/${courseId}/workspace/submissions/${submissionId}`);
  },

  async downloadWorkspaceFile(path: string): Promise<void> {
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
};
