import type { Dispatch, SetStateAction } from 'react';
import {
  Download,
  Edit3,
  FilePlus2,
  Plus,
  Save,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import { DateTimePicker } from '../../../components/DateTimePicker';
import type {
  TrainingCourse,
  TrainingCourseDetail,
  TrainingCourseSchedule,
  TrainingMaterial,
} from '../../../services/trainingService';
import {
  adminDangerButtonClass,
  adminIconButtonClass,
  adminIconDangerButtonClass,
  adminPrimaryButtonClass,
  adminSecondaryButtonClass,
} from '../adminUi';
import type { CourseForm, ScheduleForm, TrainingText } from './types';
import { emptyScheduleForm, formatDateTime, formatFileSize, inputClass, textareaClass } from './utils';
import { Field } from './SharedFields';

interface CoursePanelProps {
  courses: TrainingCourse[];
  selectedCourseId: number | null;
  selectedCourse: TrainingCourseDetail | null;
  courseForm: CourseForm;
  scheduleForm: ScheduleForm;
  editingScheduleId: number | null;
  materialFile: File | null;
  isCourseSaving: boolean;
  isScheduleSaving: boolean;
  isMaterialUploading: boolean;
  language: 'cn' | 'en';
  locale: string;
  text: TrainingText;
  startNewCourse: () => void;
  selectCourse: (id: number, setBusy?: boolean) => Promise<void>;
  setCourseForm: Dispatch<SetStateAction<CourseForm>>;
  setScheduleForm: Dispatch<SetStateAction<ScheduleForm>>;
  setEditingScheduleId: Dispatch<SetStateAction<number | null>>;
  setMaterialFile: Dispatch<SetStateAction<File | null>>;
  handleDeleteCourse: () => Promise<void>;
  handleSaveCourse: () => Promise<void>;
  handleSaveSchedule: () => Promise<void>;
  editSchedule: (schedule: TrainingCourseSchedule) => void;
  handleDeleteSchedule: (schedule: TrainingCourseSchedule) => Promise<void>;
  handleUploadMaterial: () => Promise<void>;
  handleDownloadMaterial: (material: TrainingMaterial) => Promise<void>;
  handleDeleteMaterial: (material: TrainingMaterial) => Promise<void>;
}

export const CoursePanel = ({
  courses,
  selectedCourseId,
  selectedCourse,
  courseForm,
  scheduleForm,
  editingScheduleId,
  materialFile,
  isCourseSaving,
  isScheduleSaving,
  isMaterialUploading,
  language,
  locale,
  text,
  startNewCourse,
  selectCourse,
  setCourseForm,
  setScheduleForm,
  setEditingScheduleId,
  setMaterialFile,
  handleDeleteCourse,
  handleSaveCourse,
  handleSaveSchedule,
  editSchedule,
  handleDeleteSchedule,
  handleUploadMaterial,
  handleDownloadMaterial,
  handleDeleteMaterial,
}: CoursePanelProps) => (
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
);
