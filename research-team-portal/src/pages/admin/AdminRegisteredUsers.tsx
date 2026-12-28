import React, { useEffect, useMemo, useState } from 'react';
import { RegisteredUser, adminUserService } from '../../services/adminUserService';
import { useLanguage } from '../../contexts/LanguageContext';
import { ModalShell } from '../../components/admin/ModalShell';
import { SearchInput } from '../../components/admin/SearchInput';
import { TableState } from '../../components/admin/TableState';
import countries from 'i18n-iso-countries';
import zhLocale from 'i18n-iso-countries/langs/zh.json';
import {
  Download,
  Globe,
  IdCard,
  Power,
  Trash2,
  Shield,
  Building2,
  Users,
  X,
} from 'lucide-react';

countries.registerLocale(zhLocale);

/** 与注册页保持一致的组织类型/身份编码 */
const ORGANIZATION_TYPE_LABELS: Record<string, { cn: string; en: string }> = {
  '01': { cn: '高等教育', en: 'Higher Education' },
  '02': { cn: '私营企业', en: 'Private Enterprise' },
  '03': { cn: '科研机构', en: 'Research Institution' },
  '04': { cn: '政府机构', en: 'Government Agency' },
  '05': { cn: '非营利组织', en: 'Non-profit Organization' },
};

const IDENTITY_LABELS: Record<string, { cn: string; en: string }> = {
  '01': { cn: '本科生', en: 'Undergraduate Student' },
  '02': { cn: '硕士研究生', en: "Master's Student" },
  '03': { cn: '博士研究生', en: 'Doctoral Student' },
  '04': { cn: '博士后研究人员', en: 'Postdoctoral Researcher' },
  '05': { cn: '其他', en: 'Other' },
};

/** ISO 3166-1 两位码转国旗 emoji，无效码返回空串 */
const isoToFlagEmoji = (iso?: string | null): string => {
  if (!iso || iso.length !== 2 || !/^[a-zA-Z]{2}$/.test(iso)) return '';
  return String.fromCodePoint(
    ...iso
      .toUpperCase()
      .split('')
      .map((c) => 0x1f1a5 + c.charCodeAt(0))
  );
};

const escapeCsvField = (value: string): string => {
  const v = value ?? '';
  return /[",\r\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v;
};

export const AdminRegisteredUsers: React.FC = () => {
  const { language } = useLanguage();
  const [users, setUsers] = useState<RegisteredUser[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [keyword, setKeyword] = useState('');
  const [countryFilter, setCountryFilter] = useState('');
  const [identityFilter, setIdentityFilter] = useState('');
  const [orgTypeFilter, setOrgTypeFilter] = useState('');
  const [detailUser, setDetailUser] = useState<RegisteredUser | null>(null);

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await adminUserService.listRegisteredUsers();
      setUsers(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load registered users');
    } finally {
      setLoading(false);
    }
  };

  const t = {
    cn: {
      title: '注册用户信息',
      subtitle: '查看公开注册用户提交的个人资料：国家、地区、身份、机构与研究方向',
      adminAccess: '管理员权限',
      totalUsers: '注册用户',
      totalCountries: '覆盖国家',
      totalOrganizations: '覆盖机构',
      searchPlaceholder: '搜索用户名、邮箱、机构或研究方向',
      allCountries: '全部国家',
      allIdentities: '全部身份',
      allOrgTypes: '全部组织类型',
      exportCsv: '导出 CSV',
      username: '用户名',
      realName: '姓名',
      email: '邮箱',
      phone: '手机号',
      country: '国家',
      region: '地区',
      organization: '机构组织',
      organizationType: '组织类型',
      identity: '身份',
      researchDirection: '研究方向',
      registeredAt: '注册时间',
      lastLogin: '最后登录',
      profileUpdatedAt: '资料更新时间',
      status: '状态',
      active: '正常',
      inactive: '禁用',
      actions: '操作',
      viewDetail: '查看详情',
      enable: '启用', disable: '禁用', remove: '删除',
      detailTitle: '注册资料详情',
      notProvided: '未填写',
      loading: '加载中...',
      noData: '暂无注册用户',
      noMatch: '没有符合筛选条件的用户',
      resetFilters: '重置筛选',
      count: '共 {count} 位用户',
    },
    en: {
      title: 'Registered Users',
      subtitle: 'View profile details submitted at registration: country, region, identity, organization and research direction',
      adminAccess: 'Admin Access',
      totalUsers: 'Registered Users',
      totalCountries: 'Countries',
      totalOrganizations: 'Organizations',
      searchPlaceholder: 'Search username, email, organization, or research direction',
      allCountries: 'All countries',
      allIdentities: 'All identities',
      allOrgTypes: 'All org types',
      exportCsv: 'Export CSV',
      username: 'Username',
      realName: 'Name',
      email: 'Email',
      phone: 'Phone',
      country: 'Country',
      region: 'Region',
      organization: 'Organization',
      organizationType: 'Org Type',
      identity: 'Identity',
      researchDirection: 'Research Direction',
      registeredAt: 'Registered At',
      lastLogin: 'Last Login',
      profileUpdatedAt: 'Profile Updated',
      status: 'Status',
      active: 'Active',
      inactive: 'Inactive',
      actions: 'Actions',
      viewDetail: 'View detail',
      enable: 'Enable', disable: 'Disable', remove: 'Delete',
      detailTitle: 'Registration Profile',
      notProvided: 'Not provided',
      loading: 'Loading...',
      noData: 'No registered users yet',
      noMatch: 'No users match the current filters',
      resetFilters: 'Reset filters',
      count: '{count} users in total',
    },
  }[language];

  // 新注册的排在前面
  const sortedUsers = useMemo(() => {
    return [...users].sort((a, b) => {
      const ta = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const tb = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      if (ta !== tb) return tb - ta;
      return b.id - a.id;
    });
  }, [users]);

  const changeAccount = async (user: RegisteredUser, action: 'enable' | 'disable' | 'remove') => {
    if (!window.confirm(language === 'cn' ? `确认${t[action]}账号“${user.username}”？` : `${t[action]} account “${user.username}”?`)) return;
    setBusy(true);
    setError('');
    try {
      if (action === 'remove') {
        await adminUserService.deleteRegisteredUser(user.id);
        setUsers(prev => prev.filter(item => item.id !== user.id));
      } else {
        const enabled = action === 'enable';
        await adminUserService.setRegisteredEnabled(user.id, enabled);
        setUsers(prev => prev.map(item => item.id === user.id ? { ...item, status: enabled ? 1 : 0 } : item));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : language === 'cn' ? '操作失败' : 'Action failed');
    } finally {
      setBusy(false);
    }
  };

  const stats = useMemo(() => {
    const countrySet = new Set<string>();
    const orgSet = new Set<string>();
    users.forEach((u) => {
      const key = (u.countryIso || u.country || '').trim();
      if (key) countrySet.add(key);
      const org = (u.organization || '').trim();
      if (org) orgSet.add(org);
    });
    return { users: users.length, countries: countrySet.size, organizations: orgSet.size };
  }, [users]);

  const countryOptions = useMemo(() => {
    const map = new Map<string, string>();
    users.forEach((u) => {
      const iso = (u.countryIso || '').trim();
      const name = (u.country || '').trim();
      if (!iso && !name) return;
      map.set(iso || name, name);
    });
    return Array.from(map.entries())
      .map(([key, name]) => ({ key, name }))
      .sort((a, b) => a.name.localeCompare(b.name, language === 'cn' ? 'zh' : 'en'));
  }, [users, language]);

  const filteredUsers = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    return sortedUsers.filter((user) => {
      if (countryFilter) {
        const key = (user.countryIso || user.country || '').trim();
        if (key !== countryFilter) return false;
      }
      if (identityFilter && (user.identityCode || '') !== identityFilter) return false;
      if (orgTypeFilter && (user.organizationType || '') !== orgTypeFilter) return false;
      if (!q) return true;
      return [user.username, user.email, user.phone, user.realName, user.organization, user.researchDirection, user.city]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(q));
    });
  }, [sortedUsers, countryFilter, identityFilter, orgTypeFilter, keyword]);

  const getCountryLabel = (user: RegisteredUser): string => {
    const iso = (user.countryIso || '').trim();
    const stored = (user.country || '').trim();
    if (language === 'cn' && iso) {
      const zhName = countries.getName(iso.toUpperCase(), 'zh');
      if (zhName) return zhName;
    }
    return stored || iso || '-';
  };

  const getOrgTypeLabel = (code?: string | null): string => {
    if (!code) return t.notProvided;
    const label = ORGANIZATION_TYPE_LABELS[code];
    if (!label) return code;
    return language === 'cn' ? label.cn : label.en;
  };

  const getIdentityLabel = (code?: string | null): string => {
    if (!code) return t.notProvided;
    const label = IDENTITY_LABELS[code];
    if (!label) return code;
    return language === 'cn' ? label.cn : label.en;
  };

  const formatDate = (dateStr?: string | null) => {
    if (!dateStr) return '-';
    return new Date(dateStr).toLocaleString(language === 'cn' ? 'zh-CN' : 'en-US');
  };

  const handleExportCsv = () => {
    const header = [
      t.username,
      t.realName,
      t.email,
      t.phone,
      t.country,
      t.region,
      t.organization,
      t.organizationType,
      t.identity,
      t.researchDirection,
      t.registeredAt,
      t.lastLogin,
    ].join(',');
    const lines = filteredUsers.map((u) =>
      [
        u.username,
        u.realName || '',
        u.email,
        u.phone || '',
        `${isoToFlagEmoji(u.countryIso)} ${getCountryLabel(u)}`.trim(),
        u.city || '',
        u.organization || '',
        getOrgTypeLabel(u.organizationType),
        getIdentityLabel(u.identityCode),
        u.researchDirection || '',
        formatDate(u.createdAt),
        formatDate(u.lastLoginAt),
      ]
        .map(escapeCsvField)
        .join(',')
    );
    const blob = new Blob([`\ufeff${[header, ...lines].join('\r\n')}\r\n`], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `registered-users-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const resetFilters = () => {
    setKeyword('');
    setCountryFilter('');
    setIdentityFilter('');
    setOrgTypeFilter('');
  };

  const hasFilters = keyword || countryFilter || identityFilter || orgTypeFilter;

  const renderValue = (value?: string | null) =>
    value ? <span className="text-slate-700">{value}</span> : <span className="text-slate-400">{t.notProvided}</span>;

  const detailRows: Array<{ label: string; content: React.ReactNode }> = detailUser
    ? [
        { label: t.username, content: detailUser.username },
        { label: t.realName, content: renderValue(detailUser.realName) },
        { label: t.email, content: detailUser.email },
        { label: t.phone, content: renderValue(detailUser.phone) },
        {
          label: t.country,
          content: renderValue(
            detailUser.country || detailUser.countryIso
              ? `${isoToFlagEmoji(detailUser.countryIso)} ${getCountryLabel(detailUser)}`.trim()
              : null
          ),
        },
        { label: t.region, content: renderValue(detailUser.city) },
        { label: t.organization, content: renderValue(detailUser.organization) },
        { label: t.organizationType, content: getOrgTypeLabel(detailUser.organizationType) },
        { label: t.identity, content: getIdentityLabel(detailUser.identityCode) },
        { label: t.researchDirection, content: renderValue(detailUser.researchDirection) },
        { label: t.registeredAt, content: formatDate(detailUser.createdAt) },
        { label: t.lastLogin, content: formatDate(detailUser.lastLoginAt) },
        { label: t.profileUpdatedAt, content: formatDate(detailUser.profileUpdatedAt) },
        {
          label: t.status,
          content: detailUser.status === 1 ? (
            <span className="px-2 py-1 text-xs bg-emerald-100 text-emerald-700 rounded-none">{t.active}</span>
          ) : (
            <span className="px-2 py-1 text-xs bg-slate-100 text-slate-600 rounded-none">{t.inactive}</span>
          ),
        },
      ]
    : [];

  const statCards = [
    { icon: <Users size={18} />, label: t.totalUsers, value: String(stats.users), color: 'bg-blue-100 text-blue-600' },
    { icon: <Globe size={18} />, label: t.totalCountries, value: String(stats.countries), color: 'bg-emerald-100 text-emerald-600' },
    { icon: <Building2 size={18} />, label: t.totalOrganizations, value: String(stats.organizations), color: 'bg-violet-100 text-violet-600' },
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-none bg-blue-100 flex items-center justify-center">
            <IdCard className="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">{t.title}</h1>
            <p className="text-sm text-slate-500">{t.subtitle}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-amber-50 text-amber-700 rounded-none text-sm">
          <Shield className="w-4 h-4" />
          <span>{t.adminAccess}</span>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {statCards.map((card) => (
          <div key={card.label} className="flex items-center gap-4 rounded-none border border-slate-200 bg-white p-4">
            <div className={`flex h-10 w-10 items-center justify-center rounded-none ${card.color}`}>
              {card.icon}
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-900">{card.value}</div>
              <div className="text-xs text-slate-500">{card.label}</div>
            </div>
          </div>
        ))}
      </div>

      {error && (
        <div className="flex items-center justify-between rounded-none border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <span>{error}</span>
          <button onClick={() => setError('')} className="text-red-500 hover:text-red-700">
            <X size={16} />
          </button>
        </div>
      )}

      {/* Filters + table */}
      <div className="overflow-hidden rounded-none border border-slate-200 bg-white">
        <div className="flex flex-col gap-3 border-b border-slate-200 p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <SearchInput
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder={t.searchPlaceholder}
            />
            <select
              value={countryFilter}
              onChange={(e) => setCountryFilter(e.target.value)}
              className="rounded-none border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">{t.allCountries}</option>
              {countryOptions.map((c) => (
                <option key={c.key} value={c.key}>
                  {c.name}
                </option>
              ))}
            </select>
            <select
              value={identityFilter}
              onChange={(e) => setIdentityFilter(e.target.value)}
              className="rounded-none border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">{t.allIdentities}</option>
              {Object.entries(IDENTITY_LABELS).map(([code, label]) => (
                <option key={code} value={code}>
                  {language === 'cn' ? label.cn : label.en}
                </option>
              ))}
            </select>
            <select
              value={orgTypeFilter}
              onChange={(e) => setOrgTypeFilter(e.target.value)}
              className="rounded-none border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">{t.allOrgTypes}</option>
              {Object.entries(ORGANIZATION_TYPE_LABELS).map(([code, label]) => (
                <option key={code} value={code}>
                  {language === 'cn' ? label.cn : label.en}
                </option>
              ))}
            </select>
            {hasFilters && (
              <button
                onClick={resetFilters}
                className="text-sm text-slate-500 underline-offset-2 hover:text-slate-700 hover:underline"
              >
                {t.resetFilters}
              </button>
            )}
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-slate-500">{t.count.replace('{count}', String(filteredUsers.length))}</span>
            <button
              onClick={handleExportCsv}
              disabled={filteredUsers.length === 0}
              className="flex items-center gap-2 rounded-none border border-slate-300 px-4 py-2 text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50"
            >
              <Download size={16} />
              {t.exportCsv}
            </button>
          </div>
        </div>

        {loading && users.length === 0 ? (
          <TableState>{t.loading}</TableState>
        ) : users.length === 0 ? (
          <TableState>{t.noData}</TableState>
        ) : filteredUsers.length === 0 ? (
          <TableState>{t.noMatch}</TableState>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b border-slate-200 bg-slate-50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium text-slate-700">{t.username}</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-slate-700">{t.email}</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-slate-700">{t.country}</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-slate-700">{t.region}</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-slate-700">{t.organization}</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-slate-700">{t.organizationType}</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-slate-700">{t.identity}</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-slate-700">{t.researchDirection}</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-slate-700">{t.registeredAt}</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-slate-700">{t.actions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredUsers.map((user) => (
                  <tr key={user.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-slate-900">{user.username}</span>
                        {user.status !== 1 && (
                          <span className="px-1.5 py-0.5 text-xs bg-amber-100 text-amber-700 rounded-none">{t.inactive}</span>
                        )}
                      </div>
                      {user.realName && <div className="text-xs text-slate-500">{user.realName}</div>}
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-600">{user.email}</td>
                    <td className="px-4 py-3 text-sm text-slate-600">
                      <span className="mr-1.5">{isoToFlagEmoji(user.countryIso)}</span>
                      {getCountryLabel(user)}
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-600">
                      {user.city || <span className="text-slate-400">{t.notProvided}</span>}
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-600">
                      {user.organization || <span className="text-slate-400">{t.notProvided}</span>}
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-600">{getOrgTypeLabel(user.organizationType)}</td>
                    <td className="px-4 py-3 text-sm text-slate-600">{getIdentityLabel(user.identityCode)}</td>
                    <td className="max-w-[180px] truncate px-4 py-3 text-sm text-slate-600" title={user.researchDirection || ''}>
                      {user.researchDirection || <span className="text-slate-400">{t.notProvided}</span>}
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-500">{formatDate(user.createdAt)}</td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <button
                        disabled={busy}
                        onClick={() => setDetailUser(user)}
                        className="rounded-none p-1 text-slate-400 transition-colors hover:bg-blue-50 hover:text-blue-600"
                        title={t.viewDetail}
                      >
                        <IdCard size={16} />
                      </button>
                      <button disabled={busy} className="rounded-none p-2 text-blue-600 hover:bg-blue-50 disabled:opacity-50"
                        title={user.status === 1 ? t.disable : t.enable}
                        onClick={() => changeAccount(user, user.status === 1 ? 'disable' : 'enable')}>
                        <Power size={16} />
                      </button>
                      <button disabled={busy} className="rounded-none p-2 text-red-600 hover:bg-red-50 disabled:opacity-50"
                        title={t.remove} onClick={() => changeAccount(user, 'remove')}>
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Detail Modal */}
      {detailUser && (
        <ModalShell
          title={t.detailTitle}
          subtitle={detailUser.username}
          onClose={() => setDetailUser(null)}
          bodyClassName="grid grid-cols-1 gap-x-6 gap-y-4 p-6 sm:grid-cols-2"
          footerClassName="flex justify-end border-t border-slate-200 p-6 pt-4"
          footer={
            <button
              onClick={() => setDetailUser(null)}
              className="rounded-none bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
            >
              {language === 'cn' ? '关闭' : 'Close'}
            </button>
          }
        >
          {detailRows.map((row) => (
            <div key={row.label} className={row.label === t.researchDirection ? 'sm:col-span-2' : ''}>
              <div className="mb-1 text-xs text-slate-500">{row.label}</div>
              <div className="text-sm">{row.content}</div>
            </div>
          ))}
        </ModalShell>
      )}
    </div>
  );
};
