import React, { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { UpdateMeRequest, userService } from '../services/userService';

export const Profile: React.FC = () => {
  const { user, updateUser, refreshMe } = useAuth();
  const { t } = useLanguage();

  const initialForm = useMemo<UpdateMeRequest>(() => ({
    email: user?.email || '',
    phone: user?.phone || '',
    realName: user?.realName || '',
    avatarUrl: user?.avatarUrl || '',
    country: user?.country || '',
    countryIso: user?.countryIso || '',
    city: user?.city || '',
    postalCode: user?.postalCode || '',
    organization: user?.organization || '',
    organizationType: user?.organizationType || '',
    identity: user?.identity || '',
    researchDirection: user?.researchDirection || '',
  }), [user]);

  const [form, setForm] = useState<UpdateMeRequest>(initialForm);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    setForm(initialForm);
  }, [initialForm]);

  const onSave = async () => {
    setIsLoading(true);
    setError('');
    setMessage('');
    try {
      const updated = await userService.updateMe(form);
      updateUser(updated);
      await refreshMe();
      setMessage(t('profile.saved'));
    } catch (e: any) {
      setError(e?.message || t('profile.saveFailed'));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="bg-white border border-slate-200 rounded-none p-6">
        <h1 className="text-2xl font-bold text-slate-900">{t('profile.title')}</h1>
        <p className="mt-2 text-slate-600">{t('profile.subtitle')}</p>

        {error && (
          <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-none text-red-700 text-sm">
            {error}
          </div>
        )}
        {message && (
          <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-none text-green-700 text-sm">
            {message}
          </div>
        )}

        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <div className="text-xs text-slate-500 mb-1">{t('profile.username')}</div>
            <div className="px-3 py-2 border border-slate-200 rounded-none text-sm bg-slate-50 text-slate-700">
              {user?.username}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500 mb-1">{t('profile.role')}</div>
            <div className="px-3 py-2 border border-slate-200 rounded-none text-sm bg-slate-50 text-slate-700">
              {user?.role}
            </div>
          </div>

          <div>
            <div className="text-xs text-slate-500 mb-1">{t('profile.realName')}</div>
            <input
              value={form.realName || ''}
              onChange={(e) => setForm((p) => ({ ...p, realName: e.target.value }))}
              className="w-full px-3 py-2 border border-slate-200 rounded-none text-sm"
            />
          </div>

          <div>
            <div className="text-xs text-slate-500 mb-1">{t('profile.email')}</div>
            <input
              value={form.email}
              onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
              className="w-full px-3 py-2 border border-slate-200 rounded-none text-sm"
            />
          </div>

          <div>
            <div className="text-xs text-slate-500 mb-1">{t('profile.phone')}</div>
            <input
              value={form.phone}
              onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
              className="w-full px-3 py-2 border border-slate-200 rounded-none text-sm"
            />
          </div>

          <div>
            <div className="text-xs text-slate-500 mb-1">{t('profile.avatarUrl')}</div>
            <input
              value={form.avatarUrl || ''}
              onChange={(e) => setForm((p) => ({ ...p, avatarUrl: e.target.value }))}
              placeholder={t('profile.avatarUrlPlaceholder')}
              className="w-full px-3 py-2 border border-slate-200 rounded-none text-sm"
            />
          </div>

          <div>
            <div className="text-xs text-slate-500 mb-1">{t('profile.country')}</div>
            <input
              value={form.country}
              onChange={(e) => setForm((p) => ({ ...p, country: e.target.value }))}
              className="w-full px-3 py-2 border border-slate-200 rounded-none text-sm"
            />
          </div>

          <div>
            <div className="text-xs text-slate-500 mb-1">{t('profile.countryIso')}</div>
            <input
              value={form.countryIso}
              onChange={(e) => setForm((p) => ({ ...p, countryIso: e.target.value }))}
              className="w-full px-3 py-2 border border-slate-200 rounded-none text-sm"
            />
          </div>

          <div>
            <div className="text-xs text-slate-500 mb-1">{t('profile.city')}</div>
            <input
              value={form.city}
              onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))}
              className="w-full px-3 py-2 border border-slate-200 rounded-none text-sm"
            />
          </div>

          <div>
            <div className="text-xs text-slate-500 mb-1">{t('profile.postalCode')}</div>
            <input
              value={form.postalCode}
              onChange={(e) => setForm((p) => ({ ...p, postalCode: e.target.value }))}
              className="w-full px-3 py-2 border border-slate-200 rounded-none text-sm"
            />
          </div>

          <div>
            <div className="text-xs text-slate-500 mb-1">{t('profile.organization')}</div>
            <input
              value={form.organization}
              onChange={(e) => setForm((p) => ({ ...p, organization: e.target.value }))}
              className="w-full px-3 py-2 border border-slate-200 rounded-none text-sm"
            />
          </div>

          <div>
            <div className="text-xs text-slate-500 mb-1">{t('profile.organizationType')}</div>
            <input
              value={form.organizationType}
              onChange={(e) => setForm((p) => ({ ...p, organizationType: e.target.value }))}
              className="w-full px-3 py-2 border border-slate-200 rounded-none text-sm"
            />
          </div>

          <div>
            <div className="text-xs text-slate-500 mb-1">{t('profile.identity')}</div>
            <input
              value={form.identity}
              onChange={(e) => setForm((p) => ({ ...p, identity: e.target.value }))}
              className="w-full px-3 py-2 border border-slate-200 rounded-none text-sm"
            />
          </div>

          <div className="md:col-span-2">
            <div className="text-xs text-slate-500 mb-1">{t('profile.researchDirection')}</div>
            <textarea
              value={form.researchDirection}
              onChange={(e) => setForm((p) => ({ ...p, researchDirection: e.target.value }))}
              className="w-full px-3 py-2 border border-slate-200 rounded-none text-sm min-h-[110px]"
            />
          </div>
        </div>

        <div className="mt-6 flex items-center gap-3">
          <button
            disabled={isLoading}
            onClick={onSave}
            className="px-4 py-2 bg-slate-900 text-white rounded-none hover:bg-slate-800 disabled:bg-slate-400"
            type="button"
          >
            {isLoading ? t('profile.saving') : t('profile.save')}
          </button>
        </div>
      </div>
    </div>
  );
};
