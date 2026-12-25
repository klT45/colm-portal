import React, { useEffect, useMemo, useState } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { mailService, SiteMail } from '../services/mailService';
import { CheckCheck, Inbox as InboxIcon, Mail, MailOpen } from 'lucide-react';

const formatDateTime = (value?: string | null, locale = 'zh-CN') => {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(locale, {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
};

export const Inbox: React.FC = () => {
  const { language, t } = useLanguage();
  const [mails, setMails] = useState<SiteMail[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const locale = language === 'cn' ? 'zh-CN' : 'en-US';

  const selected = useMemo(
    () => mails.find((item) => item.id === selectedId) || null,
    [mails, selectedId]
  );

  const unreadCount = mails.filter((item) => !item.isRead).length;

  const loadMails = async (preferId?: number | null) => {
    setLoading(true);
    setError(null);
    try {
      const items = await mailService.listMyMails();
      setMails(items);
      const nextId = preferId && items.some((item) => item.id === preferId)
        ? preferId
        : items[0]?.id ?? null;
      setSelectedId(nextId);
    } catch (err: any) {
      setError(String(err?.message || t('mail.loadFailed')));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMails();
  }, []);

  const openMail = async (mail: SiteMail) => {
    setSelectedId(mail.id);
    if (mail.isRead) return;
    try {
      const updated = await mailService.getMail(mail.id);
      setMails((current) => current.map((item) => (item.id === updated.id ? updated : item)));
      window.dispatchEvent(new Event('mail:changed'));
    } catch {
      /* 打开详情失败不影响列表展示 */
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await mailService.markAllRead();
      setMails((current) => current.map((item) => ({ ...item, isRead: true })));
      window.dispatchEvent(new Event('mail:changed'));
    } catch (err: any) {
      setError(String(err?.message || t('mail.loadFailed')));
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{t('mail.title')}</h1>
          <p className="mt-1 text-sm text-slate-500">{t('mail.subtitle')}</p>
        </div>
        <button
          type="button"
          onClick={handleMarkAllRead}
          disabled={!unreadCount}
          className="inline-flex items-center gap-2 rounded-none border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:border-slate-400 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <CheckCheck className="h-4 w-4" />
          {t('mail.markAllRead')}
        </button>
      </div>

      {error && (
        <div className="mb-4 rounded-none border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-[320px_minmax(0,1fr)]">
        <section className="overflow-hidden rounded-none border border-slate-200 bg-white">
          <div className="border-b border-slate-100 px-4 py-3 text-sm font-medium text-slate-600">
            {language === 'cn' ? `共 ${mails.length} 封` : `${mails.length} messages`}
            {unreadCount > 0 ? (language === 'cn' ? ` · ${unreadCount} 封未读` : ` · ${unreadCount} unread`) : ''}
          </div>
          <div className="max-h-[640px] divide-y divide-slate-100 overflow-y-auto">
            {loading ? (
              <div className="px-4 py-12 text-center text-sm text-slate-500">{t('mail.loading')}</div>
            ) : mails.length ? mails.map((mail) => (
              <button
                key={mail.id}
                type="button"
                onClick={() => openMail(mail)}
                className={`block w-full px-4 py-3 text-left transition hover:bg-slate-50 ${
                  selectedId === mail.id ? 'bg-sky-50' : ''
                }`}
              >
                <div className="flex items-start gap-3">
                  {mail.isRead
                    ? <MailOpen className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                    : <Mail className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" />}
                  <div className="min-w-0 flex-1">
                    <div className={`truncate text-sm ${mail.isRead ? 'font-medium text-slate-700' : 'font-semibold text-slate-900'}`}>
                      {mail.subject}
                    </div>
                    <div className="mt-1 text-xs text-slate-400">{formatDateTime(mail.createdAt, locale)}</div>
                  </div>
                  {!mail.isRead && <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-sky-500" />}
                </div>
              </button>
            )) : (
              <div className="flex flex-col items-center gap-2 px-4 py-16 text-sm text-slate-500">
                <InboxIcon className="h-8 w-8 text-slate-300" />
                {t('mail.empty')}
              </div>
            )}
          </div>
        </section>

        <section className="min-h-[420px] rounded-none border border-slate-200 bg-white p-6">
          {selected ? (
            <>
              <h2 className="text-xl font-semibold text-slate-900">{selected.subject}</h2>
              <p className="mt-2 text-sm text-slate-400">{formatDateTime(selected.createdAt, locale)}</p>
              <div className="mt-6 whitespace-pre-wrap text-sm leading-7 text-slate-700">
                {selected.body}
              </div>
            </>
          ) : (
            <div className="flex h-full min-h-[360px] flex-col items-center justify-center gap-2 text-sm text-slate-500">
              <InboxIcon className="h-8 w-8 text-slate-300" />
              {t('mail.empty')}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
