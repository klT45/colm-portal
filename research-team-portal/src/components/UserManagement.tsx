import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import {
  adminUserService,
  InternalUser,
  CreateInternalUserRequest,
  UpdateInternalUserRequest,
  BulkCreateInternalUserResponse,
} from '../services/adminUserService';
import { Plus, X, Upload } from 'lucide-react';
import { ParsedUserRow, parseUserFile, buildTemplateCsv } from '../utils/bulkUserImport';
import { initialFormData } from './userManagement/types';
import type { RoleFilter, UserFormData } from './userManagement/types';
import { userManagementTranslations } from './userManagement/translations';
import { escapeCsvField, triggerCsvDownload } from './userManagement/utils';
import { UserTableSection } from './userManagement/UserTableSection';
import { CreateUserModal } from './userManagement/CreateUserModal';
import { EditUserModal } from './userManagement/EditUserModal';
import { BulkImportModal } from './userManagement/BulkImportModal';
import { ViewPasswordModal } from './userManagement/ViewPasswordModal';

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
  const [roleFilter, setRoleFilter] = useState<RoleFilter>('all');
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

  const t = userManagementTranslations[language];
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

      <UserTableSection
        t={t}
        loading={loading}
        users={users}
        filteredUsers={filteredUsers}
        roleFilter={roleFilter}
        keyword={keyword}
        setRoleFilter={setRoleFilter}
        setKeyword={setKeyword}
        openEditModal={openEditModal}
        handleViewPassword={handleViewPassword}
        handleDelete={handleDelete}
        getStatusBadge={getStatusBadge}
        getRoleBadge={getRoleBadge}
        formatDate={formatDate}
      />

      {/* Create User Modal */}
      {showCreateModal && (
        <CreateUserModal
          t={t}
          formData={formData}
          setFormData={setFormData}
          showPassword={showPassword}
          setShowPassword={setShowPassword}
          loading={loading}
          createdUserInfo={createdUserInfo}
          setShowCreateModal={setShowCreateModal}
          setCreatedUserInfo={setCreatedUserInfo}
          onCreate={handleCreate}
        />
      )}

      {/* Edit User Modal */}
      {showEditModal && selectedUser && (
        <EditUserModal
          t={t}
          language={language}
          selectedUser={selectedUser}
          formData={formData}
          setFormData={setFormData}
          showPassword={showPassword}
          setShowPassword={setShowPassword}
          loading={loading}
          setShowEditModal={setShowEditModal}
          onUpdate={handleUpdate}
        />
      )}

      {/* Bulk Add Internal Users Modal */}
      {showBulkModal && (
        <BulkImportModal
          t={t}
          bulkResult={bulkResult}
          bulkSubmitting={bulkSubmitting}
          bulkParsing={bulkParsing}
          bulkValidRows={bulkValidRows}
          bulkInvalidRows={bulkInvalidRows}
          bulkRows={bulkRows}
          bulkFileName={bulkFileName}
          bulkParseError={bulkParseError}
          fileInputRef={fileInputRef}
          closeBulkModal={closeBulkModal}
          handleBulkImport={handleBulkImport}
          downloadTemplate={downloadTemplate}
          handleBulkFileChange={handleBulkFileChange}
          exportBulkCredentials={exportBulkCredentials}
          copyBulkCredentials={copyBulkCredentials}
        />
      )}

      {/* View Password Modal */}
      {showPasswordModal && selectedUser && (
        <ViewPasswordModal
          t={t}
          selectedUser={selectedUser}
          viewedPassword={viewedPassword}
          setShowPasswordModal={setShowPasswordModal}
        />
      )}
    </div>
  );
};
