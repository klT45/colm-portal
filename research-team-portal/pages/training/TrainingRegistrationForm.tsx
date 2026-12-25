import React, { useMemo, useState } from 'react';
import { AlertCircle, Check, CheckCircle2, Send } from 'lucide-react';
import {
  trainingService,
  TrainingCourseDetail,
  TrainingRegistrationRequest,
} from '../../services/trainingService';
import { UserInfo } from '../../services/authService';
import { AlertDialog } from '../../components/ui/AlertDialog';

interface TrainingRegistrationFormProps {
  course: TrainingCourseDetail;
  language: 'cn' | 'en';
  user: UserInfo;
  onOpenStatus: () => void;
}

type FormState = {
  name: string;
  gender: '' | '1' | '2';
  email: string;
  phone: string;
  affiliation: string;
  workStudyStep: '0' | '1' | '2' | '3' | '4' | '5';
  workStudyStepDesc: string;
  hasGroup: '0' | '1';
  chiefResearcherNames: string;
  linuxLevel: number;
  hasSkilledProgramLanguage: '0' | '1';
  programLanguages: string[];
  programLanguageOther: string;
  whyRegister: string;
  hasUsedModel: '0' | '1';
  researchDirection: string;
  hasColmPlan: '0' | '1';
  colmPlan: string;
  researchExperience: string;
};

const labels = {
  cn: {
    title: '培训报名',
    subtitle: '请按真实情况填写报名信息，提交后进入待审核状态。',
    name: '姓名',
    gender: '性别',
    selectGender: '请选择性别',
    male: '男',
    female: '女',
    email: '电子邮件',
    phone: '联系电话',
    affiliation: '所在单位院系或研究单位',
    workStudyStep: '工作学习阶段',
    otherStep: '其他阶段说明',
    hasGroup: '是否有所属团队',
    chiefResearcherNames: '团队首席研究员姓名、导师姓名',
    linuxLevel: '对 LINUX 熟悉程度评价',
    linuxHint: '1 为 0 基础，10 为精通',
    hasSkilledProgramLanguage: '是否擅长某种编程语言',
    programLanguages: '擅长的编程语言',
    programLanguageOther: '其他语言',
    whyRegister: '用一句话简述为什么需要参加 CoLM 培训',
    hasUsedModel: '是否有模式使用经历',
    researchDirection: '简述研究方向',
    hasColmPlan: '是否有 CoLM 研究计划',
    colmPlan: '简要介绍研究计划',
    researchExperience: '简要介绍研究经历',
    yes: '是',
    no: '否',
    submit: '提交报名',
    submitting: '正在提交...',
    success: '报名已提交，当前状态为待审核。',
    viewStatus: '查看我的审核进度',
    required: '请填写必填项。',
  },
  en: {
    title: 'Training Registration',
    subtitle: 'Please complete the application with accurate information. It will be submitted for review.',
    name: 'Name',
    gender: 'Gender',
    selectGender: 'Select gender',
    male: 'Male',
    female: 'Female',
    email: 'Email',
    phone: 'Phone',
    affiliation: 'Department or research institution',
    workStudyStep: 'Career stage',
    otherStep: 'Other stage',
    hasGroup: 'Do you belong to a research group?',
    chiefResearcherNames: 'PI / advisor name',
    linuxLevel: 'Linux proficiency',
    linuxHint: '1 means no experience, 10 means expert',
    hasSkilledProgramLanguage: 'Are you skilled in programming languages?',
    programLanguages: 'Programming languages',
    programLanguageOther: 'Other language',
    whyRegister: 'Why do you need to join this CoLM training?',
    hasUsedModel: 'Any model experience?',
    researchDirection: 'Research direction',
    hasColmPlan: 'Any CoLM research plan?',
    colmPlan: 'Research plan',
    researchExperience: 'Research experience',
    yes: 'Yes',
    no: 'No',
    submit: 'Submit',
    submitting: 'Submitting...',
    success: 'Application submitted. Current status: pending review.',
    viewStatus: 'View My Review Progress',
    required: 'Please complete all required fields.',
  },
};

const workStudyOptions = {
  cn: [
    ['1', '本科生'],
    ['2', '硕士生'],
    ['3', '博士生'],
    ['4', '博士后'],
    ['5', '青年科学家'],
    ['0', '其他'],
  ],
  en: [
    ['1', 'Undergraduate'],
    ['2', 'Master student'],
    ['3', 'PhD student'],
    ['4', 'Postdoc'],
    ['5', 'Young scientist'],
    ['0', 'Other'],
  ],
} as const;

const programChoices = ['Python', 'Fortran', 'C/C++', 'R', 'MATLAB', 'NCL', 'Shell'];

const initialState: FormState = {
  name: '',
  gender: '',
  email: '',
  phone: '',
  affiliation: '',
  workStudyStep: '2',
  workStudyStepDesc: '',
  hasGroup: '0',
  chiefResearcherNames: '',
  linuxLevel: 1,
  hasSkilledProgramLanguage: '0',
  programLanguages: [],
  programLanguageOther: '',
  whyRegister: '',
  hasUsedModel: '0',
  researchDirection: '',
  hasColmPlan: '0',
  colmPlan: '',
  researchExperience: '',
};

export const TrainingRegistrationForm: React.FC<TrainingRegistrationFormProps> = ({
  course,
  language,
  user,
  onOpenStatus,
}) => {
  const text = labels[language];
  const [form, setForm] = useState<FormState>(() => ({
    ...initialState,
    name: user.realName || user.username || '',
    email: user.email || '',
    phone: user.phone || '',
    affiliation: user.organization || '',
    researchDirection: user.researchDirection || '',
  }));
  const [submitError, setSubmitError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);
  const [showErrorDialog, setShowErrorDialog] = useState(false);

  const selectedLanguages = useMemo(() => {
    const values = [...form.programLanguages];
    const other = form.programLanguageOther.trim();
    if (other) values.push(other);
    return values.join(', ');
  }, [form.programLanguageOther, form.programLanguages]);

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const isBlank = (value: string) => !value.trim();

  const validate = () => {
    if (
      isBlank(form.name) ||
      isBlank(form.email) ||
      isBlank(form.phone) ||
      isBlank(form.affiliation) ||
      isBlank(form.whyRegister) ||
      isBlank(form.researchDirection) ||
      isBlank(form.researchExperience)
      || !form.gender
    ) {
      return false;
    }
    if (form.workStudyStep === '0' && isBlank(form.workStudyStepDesc)) return false;
    if (form.hasGroup === '1' && isBlank(form.chiefResearcherNames)) return false;
    if (form.hasSkilledProgramLanguage === '1' && isBlank(selectedLanguages)) return false;
    if (form.hasColmPlan === '1' && isBlank(form.colmPlan)) return false;
    return true;
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSubmitError('');
    if (!validate()) {
      setSubmitError(text.required);
      setShowErrorDialog(true);
      return;
    }

    const payload: TrainingRegistrationRequest = {
      name: form.name,
      gender: form.gender as '1' | '2',
      email: form.email,
      phone: form.phone,
      affiliation: form.affiliation,
      workStudyStep: form.workStudyStep,
      workStudyStepDesc: form.workStudyStep === '0' ? form.workStudyStepDesc : undefined,
      hasGroup: form.hasGroup === '1',
      chiefResearcherNames: form.hasGroup === '1' ? form.chiefResearcherNames : undefined,
      linuxLevel: form.linuxLevel,
      hasSkilledProgramLanguage: form.hasSkilledProgramLanguage === '1',
      programLanguages: form.hasSkilledProgramLanguage === '1' ? selectedLanguages : undefined,
      whyRegister: form.whyRegister,
      hasUsedModel: form.hasUsedModel === '1',
      researchDirection: form.researchDirection,
      hasColmPlan: form.hasColmPlan === '1',
      colmPlan: form.hasColmPlan === '1' ? form.colmPlan : undefined,
      researchExperience: form.researchExperience,
    };

    setIsSubmitting(true);
    try {
      await trainingService.createRegistration(course.id, payload);
      setSubmitted(true);
      setShowSuccessDialog(true);
    } catch (error: any) {
      setSubmitError(String(error?.message || 'Submit failed'));
      setShowErrorDialog(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleProgramLanguage = (value: string) => {
    setForm((prev) => ({
      ...prev,
      programLanguages: prev.programLanguages.includes(value)
        ? prev.programLanguages.filter((item) => item !== value)
        : [...prev.programLanguages, value],
    }));
  };

  return (
    <>
      <section className="rounded-none border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-200 px-5 py-4">
        <h2 className="text-xl font-bold text-slate-950">{text.title}</h2>
        <p className="mt-1 text-sm text-slate-500">{course.name} - {text.subtitle}</p>
      </div>

      {submitted ? (
        <div className="flex items-start gap-3 px-5 py-5 text-emerald-700">
          <CheckCircle2 className="mt-0.5 h-5 w-5" />
          <div>
            <p className="font-semibold">{text.success}</p>
            <div className="mt-3 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={onOpenStatus}
                className="inline-flex items-center rounded-none bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700"
              >
                {text.viewStatus}
              </button>
            </div>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5 px-5 py-5">
          <div className="grid gap-4 md:grid-cols-2">
            <Field label={text.name} required><input value={form.name} onChange={(event) => update('name', event.target.value)} className={inputClass} /></Field>
            <Field label={text.gender} required>
              <select value={form.gender} onChange={(event) => update('gender', event.target.value as FormState['gender'])} className={inputClass}>
                <option value="" disabled>{text.selectGender}</option>
                <option value="1">{text.male}</option>
                <option value="2">{text.female}</option>
              </select>
            </Field>
            <Field label={text.email} required><input type="email" value={form.email} onChange={(event) => update('email', event.target.value)} className={inputClass} /></Field>
            <Field label={text.phone} required><input value={form.phone} onChange={(event) => update('phone', event.target.value)} className={inputClass} /></Field>
            <Field label={text.affiliation} required><input value={form.affiliation} onChange={(event) => update('affiliation', event.target.value)} className={inputClass} /></Field>
            <Field label={text.workStudyStep} required>
              <select value={form.workStudyStep} onChange={(event) => update('workStudyStep', event.target.value as FormState['workStudyStep'])} className={inputClass}>
                {workStudyOptions[language].map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </Field>
          </div>

          {form.workStudyStep === '0' ? (
            <Field label={text.otherStep} required><input value={form.workStudyStepDesc} onChange={(event) => update('workStudyStepDesc', event.target.value)} className={inputClass} /></Field>
          ) : null}

          <div className="grid gap-4 md:grid-cols-2">
            <Field label={text.hasGroup} required>
              <YesNo value={form.hasGroup} onChange={(value) => update('hasGroup', value)} text={text} />
            </Field>
            {form.hasGroup === '1' ? (
              <Field label={text.chiefResearcherNames} required><input value={form.chiefResearcherNames} onChange={(event) => update('chiefResearcherNames', event.target.value)} className={inputClass} /></Field>
            ) : null}
          </div>

          <Field label={`${text.linuxLevel}: ${form.linuxLevel}`} required hint={text.linuxHint}>
            <input
              type="range"
              min={1}
              max={10}
              value={form.linuxLevel}
              onChange={(event) => update('linuxLevel', Number(event.target.value))}
              className="w-full accent-sky-600"
            />
          </Field>

          <div className="grid gap-4 md:grid-cols-2">
            <Field label={text.hasSkilledProgramLanguage} required>
              <YesNo value={form.hasSkilledProgramLanguage} onChange={(value) => update('hasSkilledProgramLanguage', value)} text={text} />
            </Field>
          </div>

          {form.hasSkilledProgramLanguage === '1' ? (
            <Field label={text.programLanguages} required>
              <div className="flex flex-wrap gap-2">
                {programChoices.map((choice) => (
                  <label key={choice} className="inline-flex cursor-pointer items-center gap-2 rounded-none border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700">
                    <input
                      type="checkbox"
                      checked={form.programLanguages.includes(choice)}
                      onChange={() => toggleProgramLanguage(choice)}
                    />
                    {choice}
                  </label>
                ))}
              </div>
              <input
                value={form.programLanguageOther}
                onChange={(event) => update('programLanguageOther', event.target.value)}
                placeholder={text.programLanguageOther}
                className={`${inputClass} mt-3`}
              />
            </Field>
          ) : null}

          <Field label={text.whyRegister} required><input value={form.whyRegister} onChange={(event) => update('whyRegister', event.target.value)} className={inputClass} /></Field>

          <div className="grid gap-4 md:grid-cols-2">
            <Field label={text.hasUsedModel} required>
              <YesNo value={form.hasUsedModel} onChange={(value) => update('hasUsedModel', value)} text={text} />
            </Field>
            <Field label={text.hasColmPlan} required>
              <YesNo value={form.hasColmPlan} onChange={(value) => update('hasColmPlan', value)} text={text} />
            </Field>
          </div>

          <Field label={text.researchDirection} required>
            <textarea value={form.researchDirection} onChange={(event) => update('researchDirection', event.target.value)} className={textareaClass} rows={3} />
          </Field>

          {form.hasColmPlan === '1' ? (
            <Field label={text.colmPlan} required>
              <textarea value={form.colmPlan} onChange={(event) => update('colmPlan', event.target.value)} className={textareaClass} rows={3} />
            </Field>
          ) : null}

          <Field label={text.researchExperience} required>
            <textarea value={form.researchExperience} onChange={(event) => update('researchExperience', event.target.value)} className={textareaClass} rows={4} />
          </Field>

          <div className="border-t border-slate-100 pt-5">
            {submitError ? (
              <div className="mb-3 flex items-center gap-2 rounded-none border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700" role="alert">
                <AlertCircle className="h-4 w-4 shrink-0" />
                {submitError}
              </div>
            ) : null}
            <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center gap-2 rounded-none bg-sky-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Send className="h-4 w-4" />
                {isSubmitting ? text.submitting : text.submit}
              </button>
            </div>
          </div>
        </form>
      )}
    </section>

    {/* 成功弹窗 */}
    {showSuccessDialog && (
      <AlertDialog
        type="success"
        title={language === 'cn' ? '报名成功' : 'Registration Successful'}
        message={text.success}
        onClose={() => {
          setShowSuccessDialog(false);
          onOpenStatus();
        }}
        autoClose={3000}
      />
    )}

    {/* 错误弹窗 */}
    {showErrorDialog && submitError && (
      <AlertDialog
        type="error"
        title={language === 'cn' ? '提交失败' : 'Submission Failed'}
        message={submitError}
        onClose={() => setShowErrorDialog(false)}
        autoClose={0}
      />
    )}
    </>
  );
};

const inputClass = 'w-full rounded-none border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-100';
const textareaClass = `${inputClass} min-h-[92px]`;

const Field = ({
  label,
  required,
  hint,
  children,
}: {
  label: string;
  required?: boolean;
  hint?: string;
  children: React.ReactNode;
}) => (
  <label className="block">
    <span className="mb-1.5 block text-sm font-semibold text-slate-700">
      {label}{required ? <span className="text-rose-600"> *</span> : null}
    </span>
    {children}
    {hint ? <span className="mt-1 block text-xs text-slate-500">{hint}</span> : null}
  </label>
);

const YesNo = ({
  value,
  onChange,
  text,
}: {
  value: '0' | '1';
  onChange: (value: '0' | '1') => void;
  text: typeof labels.cn;
}) => (
  <div className="flex min-h-10 items-center gap-6" role="radiogroup">
    {(['1', '0'] as const).map((option) => {
      const checked = value === option;
      return (
        <button
          key={option}
          type="button"
          role="radio"
          aria-checked={checked}
          onClick={() => onChange(option)}
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700"
        >
          <span className={`flex h-5 w-5 items-center justify-center rounded-none border transition ${checked ? 'border-sky-600 bg-sky-600 text-white' : 'border-slate-300 bg-white'}`}>
            {checked ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : null}
          </span>
          {option === '1' ? text.yes : text.no}
        </button>
      );
    })}
  </div>
);
