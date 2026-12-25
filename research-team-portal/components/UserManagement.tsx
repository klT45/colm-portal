import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import {
  adminUserService,
  InternalUser,
  CreateInternalUserRequest,
  UpdateInternalUserRequest,
  BulkCreateInternalUserResponse,
} from '../services/adminUserService';
import { Eye, EyeOff, Trash2, Edit2, Plus, X, Key, Search, Upload, Download, FileSpreadsheet } from 'lucide-react';
import { ParsedUserRow, parseUserFile, buildTemplateCsv } from '../src/utils/bulkUserImport';

interface UserFormData {
  username: string;
  email: string;
  phone: string;
  realName: string;
  password: string;
  status: number;
  roles: string[];
}

const initialFormData: UserFormData = {
  username: '',
  email: '',
  phone: '',
  realName: '',
  password: '',
  status: 1,
  roles: ['internal'],
};

/** CSV 字段转义：含逗号/引号/换行时用双引号包裹并转义内部引号 */
const escapeCsvField = (value: string): string => {
  const v = value ?? '';
  return /[",\r\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v;
};

const triggerCsvDownload = (content: string, filename: string) => {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export const UserManagement: React.FC = () => {
  const { language } = useLanguage();
  const [users, setUsers] = useState<InternalUser[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState<InternalUser | null>(null);
  const [viewedPassword, setViewedPassword] = useState('');

  const [formData, setFormData] = useState<UserFormData>(initialFormData);
  const [showPassword, setShowPassword] = useState(false);
  const [createdUserInfo, setCreatedUserInfo] = useState<{username: string; password: string} | null>(null);
  const [roleFilter, setRoleFilter] = useState<'all' | 'admin' | 'internal' | 'user'>('all');
  const [keyword, setKeyword] = useState('');

  // 批量添加内部用户
  const [showBulkModal, setShowBulkModal] = useState(false);
  const [bulkFileName, setBulkFileName] = useState('');
  const [bulkRows, setBulkRows] = useState<ParsedUserRow[]>([]);
  const [bulkParseError, setBulkParseError] = useState('');
  const [bulkParsing, setBulkParsing] = useState(false);
  const [bulkSubmitting, setBulkSubmitting] = useState(false);
  const [bulkResult, setBulkResult] = useState<BulkCreateInternalUserResponse | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const bulkValidRows = useMemo(() => bulkRows.filter((r) => !r.error), [bulkRows]);
  const bulkInvalidRows = useMemo(() => bulkRows.filter((r) => r.error), [bulkRows]);

  const t = {
    cn: {
      title: '用户管理',
      subtitle: '管理系统全部用户账号（内部用户与普通注册用户），支持增删改查和查看密码',
      addUser: '添加内部用户',
      bulkAddUser: '批量添加内部用户',
      editUser: '编辑用户',
      deleteUser: '删除用户',
      viewPassword: '查看密码',
      username: '用户名',
      email: '邮箱',
      phone: '手机号',
      realName: '真实姓名',
      password: '密码',
      status: '状态',
      roles: '角色',
      active: '正常',
      inactive: '禁用',
      admin: '管理员',
      internal: '内部用户',
      user: '普通用户',
      createdAt: '创建时间',
      lastLogin: '最后登录',
      actions: '操作',
      cancel: '取消',
      confirm: '确认',
      save: '保存',
      create: '创建',
      close: '关闭',
      required: '必填',
      optional: '可选',
      autoGenerate: '留空则自动生成',
      loading: '加载中...',
      noData: '暂无数据',
      deleteConfirm: '确定要删除该用户吗？此操作不可恢复。',
      createSuccess: '用户创建成功',
      updateSuccess: '用户更新成功',
      deleteSuccess: '用户删除成功',
      passwordReset: '密码已重置',
      viewPasswordTip: '只有最近创建或重置密码的用户才能查看明文密码',
      passwordNotAvailable: '[已加密，无法显示。如需查看请重置密码]',
      allRoles: '全部角色',
      searchPlaceholder: '搜索用户名、邮箱、手机号或姓名',
      totalUsers: '共 {count} 个用户',
      notBound: '未绑定',
      // 批量导入
      bulkTitle: '批量添加内部用户',
      bulkIntro: '上传含「姓名」「邮箱」两列的表格（.xlsx / .csv），系统按「姓名拼音 + 123」生成默认密码。',
      bulkSelectFile: '选择文件',
      bulkReselect: '重新选择',
      bulkDownloadTemplate: '下载模板',
      bulkTemplateHint: '首行为表头，需包含「姓名」和「邮箱」；「手机号」「用户名」两列可选。',
      bulkParsing: '解析中…',
      bulkPreview: '导入预览',
      bulkReady: '可导入 {count} 条',
      bulkSkipped: '{count} 条有问题将被跳过',
      bulkRow: '行号',
      bulkStartImport: '开始导入 {count} 条',
      bulkImporting: '导入中…',
      bulkNoValidRows: '没有可导入的数据，请修正文件后重试',
      bulkResultTitle: '导入结果',
      bulkResultSummary: '成功 {success} 条，失败 {failure} 条，共 {total} 条',
      bulkFailureReason: '失败原因',
      bulkCopyCredentials: '复制账号密码',
      bulkCopied: '已复制到剪贴板',
      bulkCopyFailed: '复制失败，请手动选择文本复制',
      bulkExportCsv: '导出账号密码 CSV',
      bulkPasswordNotice: '默认密码为「姓名拼音 + 123」，请转交本人并提醒首次登录后修改。此列表关闭后无法再次查看完整密码。',
      bulkDefaultPassword: '默认密码',
    },
    en: {
      title: 'User Management',
      subtitle: 'Manage all user accounts (internal and registered users) with CRUD and password viewing',
      addUser: 'Add Internal User',
      bulkAddUser: 'Bulk Add Internal Users',
      editUser: 'Edit User',
      deleteUser: 'Delete User',
      viewPassword: 'View Password',
      username: 'Username',
      email: 'Email',
      phone: 'Phone',
      realName: 'Real Name',
      password: 'Password',
      status: 'Status',
      roles: 'Roles',
      active: 'Active',
      inactive: 'Inactive',
      admin: 'Admin',
      internal: 'Internal',
      user: 'User',
      createdAt: 'Created At',
      lastLogin: 'Last Login',
      actions: 'Actions',
      cancel: 'Cancel',
      confirm: 'Confirm',
      save: 'Save',
      create: 'Create',
      close: 'Close',
      required: 'Required',
      optional: 'Optional',
      autoGenerate: 'Leave empty to auto-generate',
      loading: 'Loading...',
      noData: 'No data',
      deleteConfirm: 'Are you sure you want to delete this user? This action cannot be undone.',
      createSuccess: 'User created successfully',
      updateSuccess: 'User updated successfully',
      deleteSuccess: 'User deleted successfully',
      passwordReset: 'Password has been reset',
      viewPasswordTip: 'Only recently created or password-reset users can view plaintext password',
      passwordNotAvailable: '[Encrypted, cannot display. Please reset password to view]',
      allRoles: 'All roles',
      searchPlaceholder: 'Search username, email, phone, or name',
      totalUsers: '{count} users in total',
      notBound: 'Not set',
      // Bulk import
      bulkTitle: 'Bulk Add Internal Users',
      bulkIntro: 'Upload a sheet with "Name" and "Email" columns (.xlsx / .csv). Default password is name pinyin + 123.',
      bulkSelectFile: 'Choose file',
      bulkReselect: 'Choose another',
      bulkDownloadTemplate: 'Download template',
      bulkTemplateHint: 'First row is the header and must include Name and Email. Phone and Username are optional.',
      bulkParsing: 'Parsing...',
      bulkPreview: 'Import preview',
      bulkReady: '{count} ready to import',
      bulkSkipped: '{count} will be skipped',
      bulkRow: 'Row',
      bulkStartImport: 'Import {count} users',
      bulkImporting: 'Importing...',
      bulkNoValidRows: 'Nothing to import. Fix the file and try again.',
      bulkResultTitle: 'Import result',
      bulkResultSummary: '{success} succeeded, {failure} failed, {total} total',
      bulkFailureReason: 'Reason',
      bulkCopyCredentials: 'Copy credentials',
      bulkCopied: 'Copied to clipboard',
      bulkCopyFailed: 'Copy failed. Please select and copy manually.',
      bulkExportCsv: 'Export credentials CSV',
      bulkPasswordNotice: 'Default password is name pinyin + 123. Share it with each user and ask them to change it after first login. Passwords cannot be viewed again after closing this list.',
      bulkDefaultPassword: 'Default password',
    },
  }[language];

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await adminUserService.listInternalUsers();
      setUsers(data);
    } catch (e: any) {
      setError(String(e?.message || 'Failed to load users'));
    } finally {
      setLoading(false);
    }
  };

  const filteredUsers = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    return users.filter((user) => {
      if (roleFilter !== 'all' && !(user.roles || []).includes(roleFilter)) return false;
      if (!q) return true;
      return [user.username, user.email, user.phone, user.realName]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(q));
    });
  }, [users, roleFilter, keyword]);

  const handleCreate = async () => {
    // 手机号可选，真实姓名必填
    if (!formData.username || !formData.email || !formData.realName) {
      setError(t.required);
      return;
    }

    setLoading(true);
    setError('');
    try {
      const request: CreateInternalUserRequest = {
        username: formData.username,
        email: formData.email,
        realName: formData.realName,
        phone: formData.phone.trim() || undefined,
        password: formData.password || undefined,
      };

      const response = await adminUserService.createInternalUser(request);
      setCreatedUserInfo({
        username: response.username,
        password: response.generatedPassword || formData.password || t.passwordNotAvailable,
      });
      setMessage(t.createSuccess);
      setFormData(initialFormData);
      await loadUsers();
    } catch (e: any) {
      setError(String(e?.message || 'Failed to create user'));
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async () => {
    if (!selectedUser) return;

    setLoading(true);
    setError('');
    try {
      const request: UpdateInternalUserRequest = {
        username: formData.username || undefined,
        email: formData.email || undefined,
        // 手机号可选：显式传空字符串让后端清空绑定（传 undefined 会被后端视为“不改动”）
        phone: formData.phone,
        realName: formData.realName || undefined,
        password: formData.password || undefined,
        status: formData.status,
        roles: formData.roles,
      };

      await adminUserService.updateInternalUser(selectedUser.id, request);
      setMessage(t.updateSuccess);
      setShowEditModal(false);
      setFormData(initialFormData);
      setSelectedUser(null);
      await loadUsers();
    } catch (e: any) {
      setError(String(e?.message || 'Failed to update user'));
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (user: InternalUser) => {
    if (!confirm(t.deleteConfirm)) return;

    setLoading(true);
    setError('');
    try {
      await adminUserService.deleteInternalUser(user.id);
      setMessage(t.deleteSuccess);
      await loadUsers();
    } catch (e: any) {
      setError(String(e?.message || 'Failed to delete user'));
    } finally {
      setLoading(false);
    }
  };

  const handleViewPassword = async (user: InternalUser) => {
    setLoading(true);
    setError('');
    try {
      const password = await adminUserService.viewUserPassword(user.id);
      setViewedPassword(password);
      setSelectedUser(user);
      setShowPasswordModal(true);
    } catch (e: any) {
      setError(String(e?.message || 'Failed to view password'));
    } finally {
      setLoading(false);
    }
  };

  const openEditModal = (user: InternalUser) => {
    setSelectedUser(user);
    setFormData({
      username: user.username,
      email: user.email,
      phone: user.phone || '',
      realName: user.realName || '',
      password: '',
      status: user.status,
      roles: user.roles || ['internal'],
    });
    setShowEditModal(true);
  };

  const openCreateModal = () => {
    setFormData(initialFormData);
    setCreatedUserInfo(null);
    setShowCreateModal(true);
  };

  const resetBulkState = () => {
    setBulkFileName('');
    setBulkRows([]);
    setBulkParseError('');
    setBulkResult(null);
    setBulkParsing(false);
    setBulkSubmitting(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const openBulkModal = () => {
    resetBulkState();
    setShowBulkModal(true);
  };

  const closeBulkModal = () => {
    setShowBulkModal(false);
    resetBulkState();
  };

  const handleBulkFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setBulkParsing(true);
    setBulkParseError('');
    setBulkRows([]);
    setBulkResult(null);
    setBulkFileName(file.name);

    try {
      const result = await parseUserFile(file);
      if (result.fatalError) {
        setBulkParseError(result.fatalError);
        setBulkRows([]);
      } else {
        setBulkRows(result.rows);
      }
    } catch (err: any) {
      setBulkParseError(String(err?.message || 'Failed to parse file'));
    } finally {
      setBulkParsing(false);
    }
  };

  const handleBulkImport = async () => {
    if (bulkValidRows.length === 0) {
      setBulkParseError(t.bulkNoValidRows);
      return;
    }

    setBulkSubmitting(true);
    setBulkParseError('');
    try {
      const response = await adminUserService.bulkCreateInternalUsers(
        bulkValidRows.map((row) => ({
          rowNumber: row.rowNumber,
          realName: row.realName,
          email: row.email,
          username: row.username,
          phone: row.phone || undefined,
          password: row.password,
        }))
      );
      // 把前端预校验就判为无效的行并入结果，避免这些行在结果页里凭空消失
      const clientFailures = bulkInvalidRows.map((row) => ({
        rowNumber: row.rowNumber,
        realName: row.realName,
        email: row.email,
        reason: row.error || '',
      }));
      const merged: BulkCreateInternalUserResponse = {
        ...response,
        totalCount: response.totalCount + clientFailures.length,
        failureCount: response.failureCount + clientFailures.length,
        failed: [...response.failed, ...clientFailures].sort(
          (a, b) => (a.rowNumber ?? 0) - (b.rowNumber ?? 0)
        ),
      };
      setBulkResult(merged);
      if (merged.successCount > 0) {
        setMessage(
          t.bulkResultSummary
            .replace('{success}', String(merged.successCount))
            .replace('{failure}', String(merged.failureCount))
            .replace('{total}', String(merged.totalCount))
        );
        await loadUsers();
      }
    } catch (err: any) {
      setBulkParseError(String(err?.message || 'Failed to import users'));
    } finally {
      setBulkSubmitting(false);
    }
  };

  const downloadTemplate = () => {
    triggerCsvDownload(buildTemplateCsv(), 'internal-users-template.csv');
  };

  const exportBulkCredentials = () => {
    if (!bulkResult || bulkResult.succeeded.length === 0) return;
    const header = '姓名,用户名,邮箱,默认密码';
    const lines = bulkResult.succeeded.map((s) =>
      [s.realName ?? '', s.username, s.email, s.password ?? ''].map(escapeCsvField).join(',')
    );
    triggerCsvDownload(`﻿${[header, ...lines].join('\r\n')}\r\n`, 'internal-users-credentials.csv');
  };

  const copyBulkCredentials = async () => {
    if (!bulkResult || bulkResult.succeeded.length === 0) return;
    const text = bulkResult.succeeded
      .map((s) => `${s.realName ?? ''}\t${s.username}\t${s.email}\t${s.password ?? ''}`)
      .join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setMessage(t.bulkCopied);
    } catch {
      setError(t.bulkCopyFailed);
    }
  };

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return '-';
    return new Date(dateStr).toLocaleString(language === 'cn' ? 'zh-CN' : 'en-US');
  };

  const getStatusBadge = (status: number) => {
    if (status === 1) {
      return <span className="px-2 py-1 text-xs bg-emerald-100 text-emerald-700 rounded-none">{t.active}</span>;
    }
    return <span className="px-2 py-1 text-xs bg-slate-100 text-slate-600 rounded-none">{t.inactive}</span>;
  };

  const getRoleBadge = (role: string) => {
    const roleMap: Record<string, string> = {
      admin: t.admin,
      internal: t.internal,
      user: t.user,
    };
    return <span className="px-2 py-1 text-xs bg-blue-100 text-blue-700 rounded-none">{roleMap[role] || role}</span>;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">{t.title}</h2>
          <p className="text-sm text-slate-500 mt-1">{t.subtitle}</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={openBulkModal}
            className="flex items-center gap-2 px-4 py-2 border border-slate-300 text-slate-700 rounded-none hover:bg-slate-50 transition-colors"
          >
            <Upload size={16} />
            {t.bulkAddUser}
          </button>
          <button
            onClick={openCreateModal}
            className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-none hover:bg-slate-800 transition-colors"
          >
            <Plus size={16} />
            {t.addUser}
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-none text-red-700 text-sm flex items-center justify-between">
          <span>{error}</span>
          <button onClick={() => setError('')} className="text-red-500 hover:text-red-700">
            <X size={16} />
          </button>
        </div>
      )}

      {message && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-none text-emerald-700 text-sm flex items-center justify-between">
          <span>{message}</span>
          <button onClick={() => setMessage('')} className="text-emerald-500 hover:text-emerald-700">
            <X size={16} />
          </button>
        </div>
      )}

      <div className="bg-white border border-slate-200 rounded-none overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value as 'all' | 'admin' | 'internal' | 'user')}
              className="px-3 py-2 border border-slate-300 rounded-none text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">{t.allRoles}</option>
              <option value="admin">{t.admin}</option>
              <option value="internal">{t.internal}</option>
              <option value="user">{t.user}</option>
            </select>
            <span className="text-sm text-slate-500">{t.totalUsers.replace('{count}', String(filteredUsers.length))}</span>
          </div>
          <label className="relative block sm:w-80">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="w-full rounded-none border border-slate-300 py-2 pl-9 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </label>
        </div>
        {loading && users.length === 0 ? (
          <div className="p-8 text-center text-slate-500">{t.loading}</div>
        ) : filteredUsers.length === 0 ? (
          <div className="p-8 text-center text-slate-500">{t.noData}</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium text-slate-700">{t.username}</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-slate-700">{t.email}</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-slate-700">{t.phone}</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-slate-700">{t.realName}</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-slate-700">{t.status}</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-slate-700">{t.roles}</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-slate-700">{t.lastLogin}</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-slate-700">{t.actions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredUsers.map((user) => (
                  <tr key={user.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 text-sm text-slate-900 font-medium">{user.username}</td>
                    <td className="px-4 py-3 text-sm text-slate-600">{user.email}</td>
                    <td className="px-4 py-3 text-sm text-slate-600">
                      {user.phone || <span className="text-slate-400">{t.notBound}</span>}
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-600">{user.realName || '-'}</td>
                    <td className="px-4 py-3">{getStatusBadge(user.status)}</td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1 flex-wrap">
                        {(user.roles || []).map((role) => (
                          <span key={role}>{getRoleBadge(role)}</span>
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-500">{formatDate(user.lastLoginAt)}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => openEditModal(user)}
                          className="p-1 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-none transition-colors"
                          title={t.editUser}
                        >
                          <Edit2 size={16} />
                        </button>
                        <button
                          onClick={() => handleViewPassword(user)}
                          className="p-1 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-none transition-colors"
                          title={t.viewPassword}
                        >
                          <Key size={16} />
                        </button>
                        <button
                          onClick={() => handleDelete(user)}
                          className="p-1 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-none transition-colors"
                          title={t.deleteUser}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create User Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-none max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-slate-900">{t.addUser}</h3>
              <button onClick={() => setShowCreateModal(false)} className="text-slate-400 hover:text-slate-600">
                <X size={20} />
              </button>
            </div>
            <div className="p-6 space-y-4">
              {createdUserInfo ? (
                <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-none space-y-2">
                  <div className="text-emerald-800 font-medium">{t.createSuccess}</div>
                  <div className="text-sm text-slate-700">
                    <span className="text-slate-500">{t.username}:</span> {createdUserInfo.username}
                  </div>
                  <div className="text-sm text-slate-700">
                    <span className="text-slate-500">{t.password}:</span>
                    <span className="font-mono bg-slate-100 px-2 py-1 rounded-none ml-2">{createdUserInfo.password}</span>
                  </div>
                  <p className="text-xs text-slate-500 mt-2">{t.viewPasswordTip}</p>
                </div>
              ) : (
                <>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      {t.username} <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={formData.username}
                      onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-300 rounded-none focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder={t.required}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      {t.email} <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-300 rounded-none focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder={t.required}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      {t.realName} <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={formData.realName}
                      onChange={(e) => setFormData({ ...formData, realName: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-300 rounded-none focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder={t.required}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      {t.phone} <span className="text-slate-400 text-xs font-normal">({t.optional})</span>
                    </label>
                    <input
                      type="text"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-300 rounded-none focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder={t.optional}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">{t.password}</label>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={formData.password}
                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        className="w-full px-3 py-2 border border-slate-300 rounded-none focus:outline-none focus:ring-2 focus:ring-blue-500 pr-10"
                        placeholder={t.autoGenerate}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                      >
                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">{t.autoGenerate}</p>
                  </div>
                </>
              )}
            </div>
            <div className="p-6 border-t border-slate-200 flex justify-end gap-3">
              <button
                onClick={() => {
                  setShowCreateModal(false);
                  setCreatedUserInfo(null);
                }}
                className="px-4 py-2 border border-slate-300 rounded-none text-slate-700 hover:bg-slate-50"
              >
                {createdUserInfo ? t.close : t.cancel}
              </button>
              {!createdUserInfo && (
                <button
                  onClick={handleCreate}
                  disabled={loading || !formData.username || !formData.email || !formData.realName}
                  className="px-4 py-2 bg-blue-600 text-white rounded-none hover:bg-blue-700 disabled:bg-slate-400"
                >
                  {loading ? t.loading : t.create}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Edit User Modal */}
      {showEditModal && selectedUser && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-none max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-slate-900">{t.editUser} - {selectedUser.username}</h3>
              <button onClick={() => setShowEditModal(false)} className="text-slate-400 hover:text-slate-600">
                <X size={20} />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">{t.username}</label>
                <input
                  type="text"
                  value={formData.username}
                  onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-none focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">{t.email}</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-none focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  {t.phone} <span className="text-slate-400 text-xs font-normal">({t.optional})</span>
                </label>
                <input
                  type="text"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-none focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder={language === 'cn' ? '留空表示不绑定手机号' : 'Leave empty for no phone'}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">{t.realName}</label>
                <input
                  type="text"
                  value={formData.realName}
                  onChange={(e) => setFormData({ ...formData, realName: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-none focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">{t.password}</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-none focus:outline-none focus:ring-2 focus:ring-blue-500 pr-10"
                    placeholder={language === 'cn' ? '不修改请留空' : 'Leave empty to keep unchanged'}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  {language === 'cn' ? '填写则重置密码，留空保持不变' : 'Fill to reset password, leave empty to keep unchanged'}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">{t.status}</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: Number(e.target.value) })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-none focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value={1}>{t.active}</option>
                  <option value={0}>{t.inactive}</option>
                </select>
              </div>
            </div>
            <div className="p-6 border-t border-slate-200 flex justify-end gap-3">
              <button
                onClick={() => setShowEditModal(false)}
                className="px-4 py-2 border border-slate-300 rounded-none text-slate-700 hover:bg-slate-50"
              >
                {t.cancel}
              </button>
              <button
                onClick={handleUpdate}
                disabled={loading}
                className="px-4 py-2 bg-blue-600 text-white rounded-none hover:bg-blue-700 disabled:bg-slate-400"
              >
                {loading ? t.loading : t.save}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bulk Add Internal Users Modal */}
      {showBulkModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-none max-w-4xl w-full max-h-[90vh] flex flex-col">
            <div className="p-6 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-slate-900">{t.bulkTitle}</h3>
              <button onClick={closeBulkModal} className="text-slate-400 hover:text-slate-600">
                <X size={20} />
              </button>
            </div>

            <div className="p-6 space-y-4 overflow-y-auto flex-1">
              {!bulkResult && (
                <>
                  <div className="p-4 bg-blue-50 border border-blue-200 rounded-none">
                    <p className="text-sm text-blue-900">{t.bulkIntro}</p>
                    <p className="text-xs text-blue-700 mt-2">{t.bulkTemplateHint}</p>
                    <button
                      onClick={downloadTemplate}
                      className="mt-3 inline-flex items-center gap-1.5 text-sm text-blue-700 hover:text-blue-900 hover:underline"
                    >
                      <Download size={14} />
                      {t.bulkDownloadTemplate}
                    </button>
                  </div>

                  <div className="flex items-center gap-3">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".xlsx,.xls,.csv"
                      onChange={handleBulkFileChange}
                      className="hidden"
                    />
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      disabled={bulkParsing || bulkSubmitting}
                      className="inline-flex items-center gap-2 px-4 py-2 border border-slate-300 rounded-none text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                    >
                      <FileSpreadsheet size={16} />
                      {bulkFileName ? t.bulkReselect : t.bulkSelectFile}
                    </button>
                    {bulkFileName && (
                      <span className="text-sm text-slate-600 truncate">{bulkFileName}</span>
                    )}
                    {bulkParsing && <span className="text-sm text-slate-500">{t.bulkParsing}</span>}
                  </div>

                  {bulkParseError && (
                    <div className="p-3 bg-red-50 border border-red-200 rounded-none text-red-700 text-sm">
                      {bulkParseError}
                    </div>
                  )}

                  {bulkRows.length > 0 && (
                    <div>
                      <div className="flex items-center gap-3 mb-2">
                        <h4 className="text-sm font-medium text-slate-900">{t.bulkPreview}</h4>
                        <span className="px-2 py-0.5 text-xs bg-emerald-100 text-emerald-700 rounded-none">
                          {t.bulkReady.replace('{count}', String(bulkValidRows.length))}
                        </span>
                        {bulkInvalidRows.length > 0 && (
                          <span className="px-2 py-0.5 text-xs bg-amber-100 text-amber-700 rounded-none">
                            {t.bulkSkipped.replace('{count}', String(bulkInvalidRows.length))}
                          </span>
                        )}
                      </div>
                      <div className="border border-slate-200 rounded-none overflow-hidden">
                        <div className="max-h-72 overflow-y-auto">
                          <table className="w-full text-sm">
                            <thead className="bg-slate-50 sticky top-0">
                              <tr>
                                <th className="px-3 py-2 text-left font-medium text-slate-600">{t.bulkRow}</th>
                                <th className="px-3 py-2 text-left font-medium text-slate-600">{t.realName}</th>
                                <th className="px-3 py-2 text-left font-medium text-slate-600">{t.email}</th>
                                <th className="px-3 py-2 text-left font-medium text-slate-600">{t.username}</th>
                                <th className="px-3 py-2 text-left font-medium text-slate-600">{t.bulkDefaultPassword}</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                              {bulkRows.map((row) => (
                                <tr key={row.rowNumber} className={row.error ? 'bg-amber-50' : ''}>
                                  <td className="px-3 py-2 text-slate-500">{row.rowNumber}</td>
                                  <td className="px-3 py-2 text-slate-900">{row.realName || '-'}</td>
                                  <td className="px-3 py-2 text-slate-600">{row.email || '-'}</td>
                                  {row.error ? (
                                    <td className="px-3 py-2 text-amber-700" colSpan={2}>
                                      {row.error}
                                    </td>
                                  ) : (
                                    <>
                                      <td className="px-3 py-2 text-slate-600">{row.username}</td>
                                      <td className="px-3 py-2">
                                        <span className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded-none">
                                          {row.password}
                                        </span>
                                      </td>
                                    </>
                                  )}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>
                  )}
                </>
              )}

              {bulkResult && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <h4 className="text-sm font-medium text-slate-900">{t.bulkResultTitle}</h4>
                    <span className="px-2 py-0.5 text-xs bg-emerald-100 text-emerald-700 rounded-none">
                      {t.bulkResultSummary
                        .replace('{success}', String(bulkResult.successCount))
                        .replace('{failure}', String(bulkResult.failureCount))
                        .replace('{total}', String(bulkResult.totalCount))}
                    </span>
                  </div>

                  {bulkResult.succeeded.length > 0 && (
                    <>
                      <div className="p-3 bg-amber-50 border border-amber-200 rounded-none text-amber-800 text-xs">
                        {t.bulkPasswordNotice}
                      </div>
                      <div className="flex items-center gap-3">
                        <button
                          onClick={exportBulkCredentials}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-slate-300 rounded-none text-sm text-slate-700 hover:bg-slate-50"
                        >
                          <Download size={14} />
                          {t.bulkExportCsv}
                        </button>
                        <button
                          onClick={copyBulkCredentials}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-slate-300 rounded-none text-sm text-slate-700 hover:bg-slate-50"
                        >
                          {t.bulkCopyCredentials}
                        </button>
                      </div>
                      <div className="border border-slate-200 rounded-none overflow-hidden">
                        <div className="max-h-60 overflow-y-auto">
                          <table className="w-full text-sm">
                            <thead className="bg-slate-50 sticky top-0">
                              <tr>
                                <th className="px-3 py-2 text-left font-medium text-slate-600">{t.realName}</th>
                                <th className="px-3 py-2 text-left font-medium text-slate-600">{t.username}</th>
                                <th className="px-3 py-2 text-left font-medium text-slate-600">{t.email}</th>
                                <th className="px-3 py-2 text-left font-medium text-slate-600">{t.bulkDefaultPassword}</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                              {bulkResult.succeeded.map((s) => (
                                <tr key={s.id}>
                                  <td className="px-3 py-2 text-slate-900">{s.realName || '-'}</td>
                                  <td className="px-3 py-2 text-slate-600">{s.username}</td>
                                  <td className="px-3 py-2 text-slate-600">{s.email}</td>
                                  <td className="px-3 py-2">
                                    <span className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded-none">
                                      {s.password || '-'}
                                    </span>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </>
                  )}

                  {bulkResult.failed.length > 0 && (
                    <div className="border border-red-200 rounded-none overflow-hidden">
                      <div className="max-h-48 overflow-y-auto">
                        <table className="w-full text-sm">
                          <thead className="bg-red-50 sticky top-0">
                            <tr>
                              <th className="px-3 py-2 text-left font-medium text-red-700">{t.bulkRow}</th>
                              <th className="px-3 py-2 text-left font-medium text-red-700">{t.realName}</th>
                              <th className="px-3 py-2 text-left font-medium text-red-700">{t.email}</th>
                              <th className="px-3 py-2 text-left font-medium text-red-700">{t.bulkFailureReason}</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-red-100">
                            {bulkResult.failed.map((f, idx) => (
                              <tr key={`${f.rowNumber}-${idx}`}>
                                <td className="px-3 py-2 text-slate-500">{f.rowNumber ?? '-'}</td>
                                <td className="px-3 py-2 text-slate-900">{f.realName || '-'}</td>
                                <td className="px-3 py-2 text-slate-600">{f.email || '-'}</td>
                                <td className="px-3 py-2 text-red-700">{f.reason}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="p-6 border-t border-slate-200 flex justify-end gap-3">
              <button
                onClick={closeBulkModal}
                className="px-4 py-2 border border-slate-300 rounded-none text-slate-700 hover:bg-slate-50"
              >
                {bulkResult ? t.close : t.cancel}
              </button>
              {!bulkResult && (
                <button
                  onClick={handleBulkImport}
                  disabled={bulkSubmitting || bulkParsing || bulkValidRows.length === 0}
                  className="px-4 py-2 bg-blue-600 text-white rounded-none hover:bg-blue-700 disabled:bg-slate-400"
                >
                  {bulkSubmitting
                    ? t.bulkImporting
                    : t.bulkStartImport.replace('{count}', String(bulkValidRows.length))}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* View Password Modal */}
      {showPasswordModal && selectedUser && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-none max-w-md w-full">
            <div className="p-6 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-slate-900">{t.viewPassword} - {selectedUser.username}</h3>
              <button onClick={() => setShowPasswordModal(false)} className="text-slate-400 hover:text-slate-600">
                <X size={20} />
              </button>
            </div>
            <div className="p-6">
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-none">
                <div className="text-sm text-slate-500 mb-2">{t.password}</div>
                <div className="font-mono text-lg text-slate-900 break-all">{viewedPassword}</div>
              </div>
              <p className="text-xs text-slate-500 mt-3">{t.viewPasswordTip}</p>
            </div>
            <div className="p-6 border-t border-slate-200 flex justify-end">
              <button
                onClick={() => setShowPasswordModal(false)}
                className="px-4 py-2 bg-blue-600 text-white rounded-none hover:bg-blue-700"
              >
                {t.close}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
