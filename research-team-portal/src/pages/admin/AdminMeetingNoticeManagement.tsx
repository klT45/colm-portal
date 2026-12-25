import React, { useEffect, useMemo, useState } from 'react';
import { useLanguage } from '../../contexts/LanguageContext';
import { DateTimePicker } from '../../components/DateTimePicker';
import {
  MeetingNotice,
  MeetingNoticeRequest,
  MeetingNoticeStatus,
  meetingNoticeService,
} from '../../services/meetingNoticeService';
import {
  AlertCircle,
  Bell,
  CheckCircle,
  Eye,
  Pin,
  Plus,
  RefreshCw,
  Save,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  adminDangerButtonClass,
  adminHeaderActionsClass,
  adminHeaderCardClass,
  adminIconButtonClass,
  adminPageShellClass,
  adminPrimaryButtonClass,
  adminSecondaryButtonClass,
  adminSegmentButton,
  adminSegmentClass,
} from './adminUi';

type FormState = {
  titleCn: string;
  titleEn: string;
  summaryCn: string;
  summaryEn: string;
  contentCn: string;
  contentEn: string;
  meetingTime: string;
  locationCn: string;
  locationEn: string;
  speakerCn: string;
  speakerEn: string;
  status: MeetingNoticeStatus;
  isPinned: boolean;
  sortOrder: number;
};

const emptyForm: FormState = {
  titleCn: '',
  titleEn: '',
  summaryCn: '',
  summaryEn: '',
  contentCn: '',
  contentEn: '',
  meetingTime: '',
  locationCn: '',
  locationEn: '',
  speakerCn: '',
  speakerEn: '',
  status: 'published',
  isPinned: false,
  sortOrder: 0,
};

const statusClass: Record<MeetingNoticeStatus, string> = {
  draft: 'border-slate-200 bg-slate-50 text-slate-600',
  published: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  archived: 'border-amber-200 bg-amber-50 text-amber-700',
};

const inputClass = 'w-full rounded-none border border-slate-300 px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100';

const toDatetimeLocal = (value?: string | null) => (value ? value.slice(0, 16) : '');
const trimOptional = (value: string) => value.trim();

const toForm = (notice: MeetingNotice): FormState => ({
  titleCn: notice.titleCn || '',
  titleEn: notice.titleEn || '',
  summaryCn: notice.summaryCn || '',
  summaryEn: notice.summaryEn || '',
  contentCn: notice.contentCn || '',
  contentEn: notice.contentEn || '',
  meetingTime: toDatetimeLocal(notice.meetingTime),
  locationCn: notice.locationCn || '',
  locationEn: notice.locationEn || '',
  speakerCn: notice.speakerCn || '',
  speakerEn: notice.speakerEn || '',
  status: notice.status,
  isPinned: Boolean(notice.isPinned),
  sortOrder: notice.sortOrder || 0,
});

const sortNotices = (a: MeetingNotice, b: MeetingNotice) => {
  if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
  if ((a.sortOrder || 0) !== (b.sortOrder || 0)) return (a.sortOrder || 0) - (b.sortOrder || 0);
  return b.id - a.id;
};

export const AdminMeetingNoticeManagement: React.FC = () => {
  const { language } = useLanguage();
  const [items, setItems] = useState<MeetingNotice[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [isCreating, setIsCreating] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [keyword, setKeyword] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | MeetingNoticeStatus>('all');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const text = {
    title: language === 'cn' ? '\u7ec4\u4f1a\u901a\u77e5\u7ba1\u7406' : 'Meeting Notices',
    desc: language === 'cn' ? '\u53d1\u5e03\u7ec4\u4f1a\u901a\u77e5\uff0c\u524d\u53f0\u4f1a\u663e\u793a\u5728\u8bbf\u95ee\u5b66\u4e60\u9875\u9762\u548c\u9996\u9875\u3002' : 'Publish group meeting notices shown on Learning and Home.',
    new: language === 'cn' ? '\u65b0\u5efa\u901a\u77e5' : 'New Notice',
    refresh: language === 'cn' ? '\u5237\u65b0' : 'Refresh',
    all: language === 'cn' ? '\u5168\u90e8' : 'All',
    draft: language === 'cn' ? '\u8349\u7a3f' : 'Draft',
    published: language === 'cn' ? '\u5df2\u53d1\u5e03' : 'Published',
    archived: language === 'cn' ? '\u5df2\u5f52\u6863' : 'Archived',
    list: language === 'cn' ? '\u901a\u77e5\u5217\u8868' : 'Notices',
    edit: language === 'cn' ? '\u7f16\u8f91\u901a\u77e5' : 'Edit Notice',
    create: language === 'cn' ? '\u65b0\u5efa\u901a\u77e5' : 'Create Notice',
    save: language === 'cn' ? '\u4fdd\u5b58\u901a\u77e5' : 'Save Notice',
    delete: language === 'cn' ? '\u5220\u9664\u901a\u77e5' : 'Delete Notice',
    noData: language === 'cn' ? '\u6682\u65e0\u7ec4\u4f1a\u901a\u77e5' : 'No notices yet',
    search: language === 'cn' ? '\u641c\u7d22\u6807\u9898\u3001\u5730\u70b9\u3001\u62a5\u544a\u4eba' : 'Search title, location, speaker',
    preview: language === 'cn' ? '\u524d\u53f0\u9884\u89c8' : 'Public Preview',
  };

  const selectedItem = useMemo(() => items.find((item) => item.id === selectedId) || null, [items, selectedId]);

  const counts = useMemo(
    () => ({
      all: items.length,
      draft: items.filter((item) => item.status === 'draft').length,
      published: items.filter((item) => item.status === 'published').length,
      archived: items.filter((item) => item.status === 'archived').length,
    }),
    [items]
  );

  const filteredItems = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    return items.filter((item) => {
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      if (!q) return true;
      return [item.titleCn, item.titleEn, item.locationCn, item.locationEn, item.speakerCn, item.speakerEn]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(q));
    });
  }, [items, keyword, statusFilter]);

  const selectItem = (item: MeetingNotice) => {
    setSelectedId(item.id);
    setForm(toForm(item));
    setIsCreating(false);
  };

  const createMode = () => {
    setSelectedId(null);
    setForm(emptyForm);
    setIsCreating(true);
  };

  const loadItems = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await meetingNoticeService.listAdmin();
      const sorted = [...result].sort(sortNotices);
      setItems(sorted);
      const next = selectedId ? sorted.find((item) => item.id === selectedId) : sorted[0];
      if (next) selectItem(next);
    } catch (err) {
      console.error(err);
      setError(language === 'cn' ? '\u83b7\u53d6\u7ec4\u4f1a\u901a\u77e5\u5931\u8d25' : 'Failed to load notices');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadItems();
  }, []);

  const showSuccess = (message: string) => {
    setSuccess(message);
    window.setTimeout(() => setSuccess(null), 3000);
  };

  const toPayload = (): MeetingNoticeRequest => ({
    titleCn: form.titleCn.trim(),
    titleEn: trimOptional(form.titleEn),
    summaryCn: trimOptional(form.summaryCn),
    summaryEn: trimOptional(form.summaryEn),
    contentCn: form.contentCn.trim(),
    contentEn: trimOptional(form.contentEn),
    meetingTime: trimOptional(form.meetingTime),
    locationCn: trimOptional(form.locationCn),
    locationEn: trimOptional(form.locationEn),
    speakerCn: trimOptional(form.speakerCn),
    speakerEn: trimOptional(form.speakerEn),
    status: form.status,
    isPinned: form.isPinned,
    sortOrder: form.sortOrder,
  });

  const handleSave = async () => {
    if (!form.titleCn.trim() || !form.contentCn.trim()) {
      setError(language === 'cn' ? '\u8bf7\u81f3\u5c11\u586b\u5199\u4e2d\u6587\u6807\u9898\u548c\u4e2d\u6587\u6b63\u6587\u3002' : 'Chinese title and content are required.');
      return;
    }
    setIsSaving(true);
    setError(null);
    try {
      const payload = toPayload();
      const saved = isCreating || !selectedItem
        ? await meetingNoticeService.create(payload)
        : await meetingNoticeService.update(selectedItem.id, payload);
      const nextItems = isCreating ? [saved, ...items] : items.map((item) => (item.id === saved.id ? saved : item));
      setItems(nextItems.sort(sortNotices));
      setSelectedId(saved.id);
      setForm(toForm(saved));
      setIsCreating(false);
      showSuccess(language === 'cn' ? '\u7ec4\u4f1a\u901a\u77e5\u5df2\u4fdd\u5b58' : 'Notice saved');
    } catch (err) {
      console.error(err);
      setError(language === 'cn' ? '\u4fdd\u5b58\u7ec4\u4f1a\u901a\u77e5\u5931\u8d25' : 'Failed to save notice');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedItem) return;
    const confirmed = window.confirm(language === 'cn' ? `\u786e\u8ba4\u5220\u9664\u300c${selectedItem.titleCn}\u300d\u5417\uff1f` : `Delete "${selectedItem.titleEn || selectedItem.titleCn}"?`);
    if (!confirmed) return;
    try {
      await meetingNoticeService.delete(selectedItem.id);
      const nextItems = items.filter((item) => item.id !== selectedItem.id);
      setItems(nextItems);
      if (nextItems.length > 0) selectItem(nextItems[0]);
      else createMode();
      showSuccess(language === 'cn' ? '\u7ec4\u4f1a\u901a\u77e5\u5df2\u5220\u9664' : 'Notice deleted');
    } catch (err) {
      console.error(err);
      setError(language === 'cn' ? '\u5220\u9664\u7ec4\u4f1a\u901a\u77e5\u5931\u8d25' : 'Failed to delete notice');
    }
  };

  const statusLabel = (status: MeetingNoticeStatus) => text[status];

  return (
    <div className={adminPageShellClass}>
      <div className={adminHeaderCardClass}>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-none bg-sky-100">
              <Bell className="h-6 w-6 text-sky-700" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">{text.title}</h1>
              <p className="text-sm text-slate-500">{text.desc}</p>
            </div>
          </div>
          <div className={adminHeaderActionsClass}>
            <button onClick={loadItems} className={adminSecondaryButtonClass} disabled={isLoading}>
              <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
              {text.refresh}
            </button>
            <button onClick={createMode} className={adminPrimaryButtonClass}>
              <Plus className="h-4 w-4" />
              {text.new}
            </button>
          </div>
        </div>
      </div>

      {error && <Alert message={error} type="error" onClose={() => setError(null)} />}
      {success && <Alert message={success} type="success" onClose={() => setSuccess(null)} />}

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {(['all', 'published', 'draft', 'archived'] as const).map((key) => (
          <button
            key={key}
            onClick={() => setStatusFilter(key)}
            className={`rounded-none border bg-white p-4 text-left transition ${statusFilter === key ? 'border-slate-900 shadow-sm' : 'border-slate-200 hover:border-slate-300'}`}
          >
            <div className="text-2xl font-bold text-slate-900">{counts[key]}</div>
            <div className="mt-1 text-sm text-slate-500">{key === 'all' ? text.all : statusLabel(key)}</div>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[390px_1fr]">
        <aside className="rounded-none border border-slate-200 bg-white">
          <div className="space-y-3 border-b border-slate-200 p-4">
            <h2 className="font-semibold text-slate-900">{text.list}</h2>
            <div className={adminSegmentClass}>
              {(['all', 'published', 'draft', 'archived'] as const).map((key) => (
                <button key={key} onClick={() => setStatusFilter(key)} className={adminSegmentButton(statusFilter === key)}>
                  {key === 'all' ? text.all : statusLabel(key)}
                </button>
              ))}
            </div>
            <label className="relative block">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder={text.search}
                className="w-full rounded-none border border-slate-300 py-2.5 pl-9 pr-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </label>
          </div>
          <div className="max-h-[720px] divide-y divide-slate-100 overflow-y-auto">
            {isLoading ? (
              <div className="px-4 py-10 text-center text-sm text-slate-500">{language === 'cn' ? '\u52a0\u8f7d\u4e2d...' : 'Loading...'}</div>
            ) : filteredItems.length === 0 ? (
              <div className="px-4 py-10 text-center text-sm text-slate-500">{text.noData}</div>
            ) : (
              filteredItems.map((item) => <NoticeListItem key={item.id} item={item} language={language} active={selectedId === item.id && !isCreating} onClick={() => selectItem(item)} />)
            )}
          </div>
        </aside>

        <section className="rounded-none border border-slate-200 bg-white p-5 lg:p-6">
          <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">{isCreating ? text.create : text.edit}</h2>
              <p className="mt-1 text-sm text-slate-500">
                {language === 'cn' ? '\u82f1\u6587\u5185\u5bb9\u53ef\u9009\uff1b\u82f1\u6587\u4e3a\u7a7a\u65f6\uff0c\u82f1\u6587\u7ad9\u70b9\u4f1a\u56de\u9000\u663e\u793a\u4e2d\u6587\u3002' : 'English fields are optional; public English pages fall back to Chinese.'}
              </p>
            </div>
            <a href="/learning" target="_blank" rel="noopener noreferrer" className={adminSecondaryButtonClass}>
              <Eye className="h-4 w-4" />
              {text.preview}
            </a>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <Field label={'\u4e2d\u6587\u6807\u9898 *'}>
              <input value={form.titleCn} onChange={(e) => setForm((prev) => ({ ...prev, titleCn: e.target.value }))} className={inputClass} />
            </Field>
            <Field label="English Title">
              <input value={form.titleEn} onChange={(e) => setForm((prev) => ({ ...prev, titleEn: e.target.value }))} className={inputClass} />
            </Field>
            <Field label={'\u4e2d\u6587\u6458\u8981'}>
              <input value={form.summaryCn} onChange={(e) => setForm((prev) => ({ ...prev, summaryCn: e.target.value }))} className={inputClass} />
            </Field>
            <Field label="English Summary">
              <input value={form.summaryEn} onChange={(e) => setForm((prev) => ({ ...prev, summaryEn: e.target.value }))} className={inputClass} />
            </Field>
            <Field label={language === 'cn' ? '\u7ec4\u4f1a\u65f6\u95f4' : 'Meeting Time'}>
              <DateTimePicker
                value={form.meetingTime}
                onChange={(v) => setForm((prev) => ({ ...prev, meetingTime: v || '' }))}
                language={language}
              />
            </Field>
            <Field label={language === 'cn' ? '\u6392\u5e8f' : 'Sort Order'}>
              <input type="number" value={form.sortOrder} onChange={(e) => setForm((prev) => ({ ...prev, sortOrder: Number(e.target.value || 0) }))} className={inputClass} />
            </Field>
            <Field label={'\u4e2d\u6587\u5730\u70b9'}>
              <input value={form.locationCn} onChange={(e) => setForm((prev) => ({ ...prev, locationCn: e.target.value }))} className={inputClass} />
            </Field>
            <Field label="English Location">
              <input value={form.locationEn} onChange={(e) => setForm((prev) => ({ ...prev, locationEn: e.target.value }))} className={inputClass} />
            </Field>
            <Field label={'\u4e2d\u6587\u62a5\u544a\u4eba'}>
              <input value={form.speakerCn} onChange={(e) => setForm((prev) => ({ ...prev, speakerCn: e.target.value }))} className={inputClass} />
            </Field>
            <Field label="English Speaker">
              <input value={form.speakerEn} onChange={(e) => setForm((prev) => ({ ...prev, speakerEn: e.target.value }))} className={inputClass} />
            </Field>
            <Field label={language === 'cn' ? '\u72b6\u6001' : 'Status'}>
              <select value={form.status} onChange={(e) => setForm((prev) => ({ ...prev, status: e.target.value as MeetingNoticeStatus }))} className={inputClass}>
                <option value="published">{text.published}</option>
                <option value="draft">{text.draft}</option>
                <option value="archived">{text.archived}</option>
              </select>
            </Field>
            <label className="flex h-full min-h-[44px] items-center gap-3 rounded-none border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-700">
              <input type="checkbox" checked={form.isPinned} onChange={(e) => setForm((prev) => ({ ...prev, isPinned: e.target.checked }))} className="h-4 w-4 rounded-none border-slate-300" />
              <Pin className="h-4 w-4 text-sky-600" />
              {language === 'cn' ? '\u7f6e\u9876\u663e\u793a' : 'Pin Notice'}
            </label>
            <Field label={'\u4e2d\u6587\u6b63\u6587 *'} className="md:col-span-2">
              <textarea rows={7} value={form.contentCn} onChange={(e) => setForm((prev) => ({ ...prev, contentCn: e.target.value }))} className={inputClass} />
            </Field>
            <Field label="English Content" className="md:col-span-2">
              <textarea rows={7} value={form.contentEn} onChange={(e) => setForm((prev) => ({ ...prev, contentEn: e.target.value }))} className={inputClass} />
            </Field>
          </div>

          <div className="mt-6 flex flex-wrap justify-end gap-3">
            {!isCreating && selectedItem && (
              <button onClick={handleDelete} className={adminDangerButtonClass}>
                <Trash2 className="h-4 w-4" />
                {text.delete}
              </button>
            )}
            <button onClick={handleSave} className={adminPrimaryButtonClass} disabled={isSaving}>
              <Save className="h-4 w-4" />
              {isSaving ? (language === 'cn' ? '\u4fdd\u5b58\u4e2d...' : 'Saving...') : text.save}
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};

const Field: React.FC<{ label: string; className?: string; children: React.ReactNode }> = ({ label, className, children }) => (
  <label className={className}>
    <div className="mb-1 text-sm font-medium text-slate-700">{label}</div>
    {children}
  </label>
);

const Alert: React.FC<{ message: string; type: 'success' | 'error'; onClose: () => void }> = ({ message, type, onClose }) => (
  <div className={`flex items-center gap-2 rounded-none border px-4 py-3 text-sm ${type === 'success' ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : 'border-rose-200 bg-rose-50 text-rose-700'}`}>
    {type === 'success' ? <CheckCircle className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
    <span>{message}</span>
    <button onClick={onClose} className={`ml-auto ${adminIconButtonClass}`}>
      <X className="h-4 w-4" />
    </button>
  </div>
);

const NoticeListItem: React.FC<{ item: MeetingNotice; language: 'cn' | 'en'; active: boolean; onClick: () => void }> = ({ item, language, active, onClick }) => {
  const title = language === 'cn' ? item.titleCn : item.titleEn || item.titleCn;
  const location = language === 'cn' ? item.locationCn : item.locationEn || item.locationCn;
  const time = item.meetingTime ? new Date(item.meetingTime).toLocaleString(language === 'cn' ? 'zh-CN' : 'en-US', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }) : '-';
  return (
    <button onClick={onClick} className={`w-full px-4 py-4 text-left transition ${active ? 'bg-blue-50' : 'hover:bg-slate-50'}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            {item.isPinned && <Pin className="h-3.5 w-3.5 shrink-0 text-sky-600" />}
            <h3 className="truncate font-medium text-slate-900">{title}</h3>
          </div>
          <p className="mt-1 text-xs text-slate-500">{time}{location ? ` / ${location}` : ''}</p>
        </div>
        <span className={`shrink-0 rounded-none border px-2 py-0.5 text-[11px] font-medium ${statusClass[item.status]}`}>{item.status}</span>
      </div>
    </button>
  );
};
