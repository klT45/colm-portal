import React, { useEffect, useMemo, useState } from 'react';
import { useLanguage } from '../../contexts/LanguageContext';
import { mailService, MailTemplate } from '../../services/mailService';
import { AlertCircle, CheckCircle, Mail, Save } from 'lucide-react';
import {
  adminHeaderActionsClass,
  adminHeaderCardClass,
  adminPageShellClass,
  adminPrimaryButtonClass,
  adminSecondaryButtonClass,
} from './adminUi';

const PLACEHOLDERS = [
  { key: '{{name}}', cn: '报名人真实姓名', en: 'Applicant real name' },
  { key: '{{courseName}}', cn: '课程名称', en: 'Course name' },
  { key: '{{reviewMark}}', cn: '审核备注', en: 'Review note' },
  { key: '{{email}}', cn: '报名邮箱', en: 'Applicant email' },
];

const inputClass =
  'w-full rounded-none border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100';

const renderPreview = (text: string) =>
  text
    .replaceAll('{{name}}', '金小淳')
    .replaceAll('{{courseName}}', 'CoLM2024 培训班')
    .replaceAll('{{reviewMark}}', '场地名额有限')
    .replaceAll('{{email}}', 'example@mail.com');

export const AdminMailTemplateManagement: React.FC = () => {
  const { language } = useLanguage();
  const [templates, setTemplates] = useState<MailTemplate[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [form, setForm] = useState({ name: '', subject: '', body: '', enabled: true });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const selected = useMemo(
    () => templates.find((item) => item.id === selectedId) || null,
    [templates, selectedId]
  );

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const items = await mailService.listTemplates();
      setTemplates(items);
      const next = items.find((item) => item.id === selectedId) || items[0] || null;
      if (next) {
        setSelectedId(next.id);
        setForm({
          name: next.name,
          subject: next.subject,
          body: next.body,
          enabled: next.enabled,
        });
      }
    } catch (err: any) {
      setError(String(err?.message || (language === 'cn' ? '加载模板失败' : 'Failed to load templates')));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const selectTemplate = (item: MailTemplate) => {
    setSelectedId(item.id);
    setForm({
      name: item.name,
      subject: item.subject,
      body: item.body,
      enabled: item.enabled,
    });
    setSuccess(null);
    setError(null);
  };

  const handleSave = async () => {
    if (!selected) return;
    if (!form.subject.trim() || !form.body.trim()) {
      setError(language === 'cn' ? '主题和正文不能为空' : 'Subject and body are required');
      return;
    }
    setSaving(true);
    setError(null);
    setSuccess(null);
    try {
      const updated = await mailService.updateTemplate(selected.id, {
        name: form.name.trim(),
        subject: form.subject.trim(),
        body: form.body,
        enabled: form.enabled,
      });
      setTemplates((current) => current.map((item) => (item.id === updated.id ? updated : item)));
      setSuccess(language === 'cn' ? '模板已保存，后续审核将使用新内容发信' : 'Template saved. Later reviews will use the new content.');
    } catch (err: any) {
      setError(String(err?.message || (language === 'cn' ? '保存失败' : 'Save failed')));
    } finally {
      setSaving(false);
    }
  };

  const codeLabel = (code: string) => {
    if (code === 'TRAINING_APPROVED') return language === 'cn' ? '报名通过' : 'Approved';
    if (code === 'TRAINING_REJECTED') return language === 'cn' ? '报名不通过' : 'Rejected';
    return code;
  };

  return (
    <div className={adminPageShellClass}>
      <section className={adminHeaderCardClass}>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">
              {language === 'cn' ? '站内信模板' : 'In-site Mail Templates'}
            </h1>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-500">
              {language === 'cn'
                ? '管理员审核培训报名后，系统会按模板自动给用户发送站内信。姓名等字段请使用占位符，发送时会替换为报名表中的真实信息。'
                : 'After an admin reviews a training registration, the system automatically sends in-site mail using these templates. Use placeholders; they are replaced with the applicant’s real information.'}
            </p>
          </div>
          <div className={adminHeaderActionsClass}>
            <button type="button" onClick={load} className={adminSecondaryButtonClass}>
              {language === 'cn' ? '刷新' : 'Refresh'}
            </button>
            <button type="button" onClick={handleSave} disabled={!selected || saving} className={adminPrimaryButtonClass}>
              <Save className="h-4 w-4" />
              {saving ? (language === 'cn' ? '保存中...' : 'Saving...') : (language === 'cn' ? '保存模板' : 'Save template')}
            </button>
          </div>
        </div>
      </section>

      {error && (
        <div className="flex items-start gap-2 rounded-none border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          {error}
        </div>
      )}
      {success && (
        <div className="flex items-start gap-2 rounded-none border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          <CheckCircle className="mt-0.5 h-4 w-4 shrink-0" />
          {success}
        </div>
      )}

      <div className="grid gap-4 xl:grid-cols-[280px_minmax(0,1fr)]">
        <aside className="overflow-hidden rounded-none border border-slate-200 bg-white">
          {loading ? (
            <div className="px-4 py-10 text-center text-sm text-slate-500">
              {language === 'cn' ? '加载中...' : 'Loading...'}
            </div>
          ) : templates.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => selectTemplate(item)}
              className={`flex w-full items-start gap-3 border-b border-slate-100 px-4 py-4 text-left transition hover:bg-slate-50 ${
                selectedId === item.id ? 'bg-sky-50' : ''
              }`}
            >
              <Mail className={`mt-0.5 h-4 w-4 ${item.enabled ? 'text-sky-600' : 'text-slate-400'}`} />
              <div>
                <div className="font-medium text-slate-900">{item.name}</div>
                <div className="mt-1 text-xs text-slate-500">{codeLabel(item.code)}</div>
                <div className={`mt-2 inline-flex rounded-none px-2 py-0.5 text-xs ${
                  item.enabled ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
                }`}>
                  {item.enabled ? (language === 'cn' ? '已启用' : 'Enabled') : (language === 'cn' ? '已停用' : 'Disabled')}
                </div>
              </div>
            </button>
          ))}
        </aside>

        <section className="space-y-4">
          {selected ? (
            <>
              <div className="rounded-none border border-slate-200 bg-white p-5">
                <div className="grid gap-4">
                  <label className="block">
                    <div className="mb-1 text-sm font-medium text-slate-700">
                      {language === 'cn' ? '模板名称' : 'Template name'}
                    </div>
                    <input
                      value={form.name}
                      onChange={(e) => setForm((current) => ({ ...current, name: e.target.value }))}
                      className={inputClass}
                    />
                  </label>
                  <label className="block">
                    <div className="mb-1 text-sm font-medium text-slate-700">
                      {language === 'cn' ? '邮件主题' : 'Subject'}
                    </div>
                    <input
                      value={form.subject}
                      onChange={(e) => setForm((current) => ({ ...current, subject: e.target.value }))}
                      className={inputClass}
                    />
                  </label>
                  <label className="block">
                    <div className="mb-1 text-sm font-medium text-slate-700">
                      {language === 'cn' ? '邮件正文' : 'Body'}
                    </div>
                    <textarea
                      rows={16}
                      value={form.body}
                      onChange={(e) => setForm((current) => ({ ...current, body: e.target.value }))}
                      className={`${inputClass} min-h-[280px] font-mono leading-7`}
                    />
                  </label>
                  <label className="inline-flex items-center gap-2 text-sm text-slate-700">
                    <input
                      type="checkbox"
                      checked={form.enabled}
                      onChange={(e) => setForm((current) => ({ ...current, enabled: e.target.checked }))}
                      className="h-4 w-4 rounded-none border-slate-300"
                    />
                    {language === 'cn' ? '启用该模板（关闭后审核将不再发信）' : 'Enable this template'}
                  </label>
                </div>

                <div className="mt-5 rounded-none bg-slate-50 p-4">
                  <div className="text-sm font-medium text-slate-800">
                    {language === 'cn' ? '可用占位符' : 'Placeholders'}
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {PLACEHOLDERS.map((item) => (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => setForm((current) => ({ ...current, body: `${current.body}${item.key}` }))}
                        className="rounded-none border border-slate-200 bg-white px-2.5 py-1 font-mono text-xs text-slate-700 hover:border-sky-300 hover:text-sky-700"
                      >
                        {item.key}
                        <span className="ml-2 font-sans text-slate-400">
                          {language === 'cn' ? item.cn : item.en}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="rounded-none border border-slate-200 bg-white p-5">
                <div className="text-sm font-medium text-slate-800">
                  {language === 'cn' ? '预览（示例姓名：金小淳）' : 'Preview (sample name: 金小淳)'}
                </div>
                <div className="mt-3 rounded-none border border-slate-100 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-900">
                  {renderPreview(form.subject)}
                </div>
                <div className="mt-3 whitespace-pre-wrap rounded-none border border-slate-100 bg-slate-50 px-4 py-4 text-sm leading-7 text-slate-700">
                  {renderPreview(form.body)}
                </div>
              </div>
            </>
          ) : (
            <div className="rounded-none border border-slate-200 bg-white px-4 py-16 text-center text-sm text-slate-500">
              {language === 'cn' ? '暂无模板' : 'No templates'}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
