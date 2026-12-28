export type MainTab = 'courses' | 'registrations' | 'submissions';
export type ReviewDisplayStatus = '1' | '2' | '-1';

export type CourseForm = {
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

export type ScheduleForm = {
  title: string;
  teachers: string;
  location: string;
  startTime: string;
  endTime: string;
};

export interface TrainingText {
  title: string;
  desc: string;
  refresh: string;
  export: string;
  courses: string;
  registrations: string;
  submissions: string;
  newCourse: string;
  courseInfo: string;
  schedule: string;
  noCourse: string;
  noRegistration: string;
  saveCourse: string;
  createCourse: string;
  deleteCourse: string;
  saveSchedule: string;
  addSchedule: string;
  resetSchedule: string;
  applicant: string;
  course: string;
  status: string;
  details: string;
  reviewNote: string;
  approve: string;
  reject: string;
  deleteRegistration: string;
  search: string;
  allCourses: string;
  allStatuses: string;
  pending: string;
  materials: string;
}
