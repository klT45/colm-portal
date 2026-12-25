import React, { useEffect, useMemo, useState } from 'react';
import { useLanguage } from '../../contexts/LanguageContext';
import { resolveMediaUrl } from '../../services/mediaUrl';
import {
  adminTeamService,
  AdminTeamMemberDto,
  CreateTeamMemberRequest,
  UpdateTeamMemberRequest,
} from '../../services/adminTeamService';
import { ImageUploadField } from './pageManagement/SharedEditors';
import {
  AlertCircle,
  CheckCircle,
  ExternalLink,
  Plus,
  Save,
  Trash2,
  Users,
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
} from './adminUi';

type TeamFormState = {
  memberCode: string;
  nameCn: string;
  nameEn: string;
  roleCn: string;
  roleEn: string;
  bioCn: string;
  bioEn: string;
  avatarUrl: string;
  profileUrl: string;
  sortOrder: number;
};

const emptyForm: TeamFormState = {
  memberCode: '',
  nameCn: '',
  nameEn: '',
  roleCn: '',
  roleEn: '',
  bioCn: '',
  bioEn: '',
  avatarUrl: '',
  profileUrl: '',
  sortOrder: 0,
};

const toFormState = (member: AdminTeamMemberDto): TeamFormState => ({
  memberCode: member.memberCode || '',
  nameCn: member.nameCn || '',
  nameEn: member.nameEn || '',
  roleCn: member.roleCn || '',
  roleEn: member.roleEn || '',
  bioCn: member.bioCn || '',
  bioEn: member.bioEn || '',
  avatarUrl: member.avatarUrl || '',
  profileUrl: member.profileUrl || '',
  sortOrder: member.sortOrder || 0,
});

export const AdminTeamManagement: React.FC = () => {
  const { language } = useLanguage();
  const [members, setMembers] = useState<AdminTeamMemberDto[]>([]);
  const [selectedMemberId, setSelectedMemberId] = useState<number | null>(null);
  const [form, setForm] = useState<TeamFormState>(emptyForm);
  const [isCreating, setIsCreating] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const selectedMember = useMemo(
    () => members.find((member) => member.id === selectedMemberId) || null,
    [members, selectedMemberId]
  );

  const fetchMembers = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await adminTeamService.getAllMembers();
      setMembers(result);
      if (!selectedMemberId && result.length > 0) {
        setSelectedMemberId(result[0].id);
        setForm(toFormState(result[0]));
      } else if (selectedMemberId) {
        const next = result.find((item) => item.id === selectedMemberId);
        if (next) setForm(toFormState(next));
      }
    } catch (err) {
      console.error(err);
      setError(language === 'cn' ? '获取团队成员失败' : 'Failed to fetch team members');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchMembers();
  }, []);

  const showSuccess = (message: string) => {
    setSuccess(message);
    setTimeout(() => setSuccess(null), 3000);
  };

  const handleSelect = (member: AdminTeamMemberDto) => {
    setIsCreating(false);
    setSelectedMemberId(member.id);
    setForm(toFormState(member));
  };

  const handleCreateMode = () => {
    setIsCreating(true);
    setSelectedMemberId(null);
    setForm(emptyForm);
  };

  const handleSave = async () => {
    if (
      !form.memberCode.trim() ||
      !form.nameEn.trim() ||
      !form.roleEn.trim() ||
      !form.bioEn.trim() ||
      !form.avatarUrl.trim()
    ) {
      setError(language === 'cn' ? '请填写必填字段' : 'Please fill in required fields');
      return;
    }

    try {
      setError(null);
      if (isCreating) {
        const payload: CreateTeamMemberRequest = {
          ...form,
          profileUrl: form.profileUrl || undefined,
        };
        const created = await adminTeamService.createMember(payload);
        const nextMembers = [...members, created].sort(
          (a, b) => a.sortOrder - b.sortOrder || a.id - b.id
        );
        setMembers(nextMembers);
        setIsCreating(false);
        setSelectedMemberId(created.id);
        setForm(toFormState(created));
        showSuccess(language === 'cn' ? '团队成员创建成功' : 'Team member created');
      } else if (selectedMember) {
        const payload: UpdateTeamMemberRequest = {
          ...form,
          profileUrl: form.profileUrl || undefined,
        };
        const updated = await adminTeamService.updateMember(selectedMember.id, payload);
        const nextMembers = members
          .map((item) => (item.id === updated.id ? updated : item))
          .sort((a, b) => a.sortOrder - b.sortOrder || a.id - b.id);
        setMembers(nextMembers);
        setForm(toFormState(updated));
        showSuccess(language === 'cn' ? '团队成员更新成功' : 'Team member updated');
      }
    } catch (err) {
      console.error(err);
      setError(language === 'cn' ? '保存团队成员失败' : 'Failed to save team member');
    }
  };

  const handleDelete = async () => {
    if (!selectedMember) return;
    const confirmed = window.confirm(
      language === 'cn'
        ? `确认删除 ${selectedMember.nameCn || selectedMember.nameEn} 吗？`
        : `Delete ${selectedMember.nameEn}?`
    );
    if (!confirmed) return;

    try {
      await adminTeamService.deleteMember(selectedMember.id);
      const nextMembers = members.filter((item) => item.id !== selectedMember.id);
      setMembers(nextMembers);
      if (nextMembers.length > 0) {
        setSelectedMemberId(nextMembers[0].id);
        setForm(toFormState(nextMembers[0]));
      } else {
        setSelectedMemberId(null);
        setForm(emptyForm);
      }
      showSuccess(language === 'cn' ? '团队成员已删除' : 'Team member deleted');
    } catch (err) {
      console.error(err);
      setError(language === 'cn' ? '删除团队成员失败' : 'Failed to delete team member');
    }
  };

  return (
    <div className={adminPageShellClass}>
      <div className={adminHeaderCardClass}>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-none bg-blue-100">
              <Users className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">
                {language === 'cn' ? '团队成员管理' : 'Team Member Management'}
              </h1>
              <p className="text-sm text-slate-500">
                {language === 'cn'
                  ? '维护 About 页面中的成员头像、简介、排序和个人主页链接。'
                  : 'Manage About page portraits, bios, ordering, and profile links.'}
              </p>
            </div>
          </div>

          <div className={adminHeaderActionsClass}>
            <button onClick={handleCreateMode} className={adminPrimaryButtonClass}>
              <Plus className="h-4 w-4" />
              {language === 'cn' ? '新增成员' : 'Add Member'}
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-none border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          <AlertCircle className="h-4 w-4" />
          <span>{error}</span>
          <button onClick={() => setError(null)} className={`ml-auto ${adminIconButtonClass}`}>
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {success && (
        <div className="flex items-center gap-2 rounded-none border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          <CheckCircle className="h-4 w-4" />
          <span>{success}</span>
          <button onClick={() => setSuccess(null)} className={`ml-auto ${adminIconButtonClass}`}>
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[320px_1fr]">
        <aside className="rounded-none border border-slate-200 bg-white">
          <div className="border-b border-slate-200 px-4 py-4">
            <h2 className="font-semibold text-slate-900">
              {language === 'cn' ? '成员列表' : 'Members'}
            </h2>
          </div>
          <div className="max-h-[720px] divide-y divide-slate-100 overflow-y-auto">
            {isLoading ? (
              <div className="px-4 py-8 text-center text-sm text-slate-500">
                {language === 'cn' ? '加载中...' : 'Loading...'}
              </div>
            ) : members.length === 0 ? (
              <div className="px-4 py-8 text-center text-sm text-slate-500">
                {language === 'cn' ? '暂无成员' : 'No members'}
              </div>
            ) : (
              members.map((member) => (
                <button
                  key={member.id}
                  onClick={() => handleSelect(member)}
                  className={`flex w-full items-center gap-3 px-4 py-3 text-left transition-colors ${
                    selectedMemberId === member.id && !isCreating ? 'bg-blue-50' : 'hover:bg-slate-50'
                  }`}
                >
                  <img
                    src={resolveMediaUrl(member.avatarUrl)}
                    alt={member.nameEn}
                    className="h-12 w-12 rounded-none bg-slate-200 object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-medium text-slate-900">{member.nameEn}</div>
                    <div className="truncate text-xs text-slate-500">{member.roleEn}</div>
                    <div className="mt-1 text-xs text-slate-400">#{member.sortOrder}</div>
                  </div>
                </button>
              ))
            )}
          </div>
        </aside>

        <section className="rounded-none border border-slate-200 bg-white p-6">
          <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                {isCreating
                  ? language === 'cn'
                    ? '新增团队成员'
                    : 'Create Team Member'
                  : language === 'cn'
                    ? '编辑团队成员'
                    : 'Edit Team Member'}
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                {language === 'cn'
                  ? '中文字段留空时，前台页面会回退显示英文内容。'
                  : 'When Chinese fields are empty, the public page falls back to English.'}
              </p>
            </div>

            {!isCreating && selectedMember?.profileUrl && (
              <a
                href={selectedMember.profileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={adminSecondaryButtonClass}
              >
                <ExternalLink className="h-4 w-4" />
                {language === 'cn' ? '查看主页' : 'Open Profile'}
              </a>
            )}
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Member Code *">
              <input
                value={form.memberCode}
                onChange={(e) => setForm((prev) => ({ ...prev, memberCode: e.target.value }))}
                className="w-full rounded-none border border-slate-300 px-3 py-2 text-sm"
              />
            </Field>
            <Field label={language === 'cn' ? '排序 *' : 'Sort Order *'}>
              <input
                type="number"
                value={form.sortOrder}
                onChange={(e) => setForm((prev) => ({ ...prev, sortOrder: Number(e.target.value || 0) }))}
                className="w-full rounded-none border border-slate-300 px-3 py-2 text-sm"
              />
            </Field>
            <Field label="Name (CN)">
              <input
                value={form.nameCn}
                onChange={(e) => setForm((prev) => ({ ...prev, nameCn: e.target.value }))}
                className="w-full rounded-none border border-slate-300 px-3 py-2 text-sm"
              />
            </Field>
            <Field label="Name (EN) *">
              <input
                value={form.nameEn}
                onChange={(e) => setForm((prev) => ({ ...prev, nameEn: e.target.value }))}
                className="w-full rounded-none border border-slate-300 px-3 py-2 text-sm"
              />
            </Field>
            <Field label="Role (CN)">
              <input
                value={form.roleCn}
                onChange={(e) => setForm((prev) => ({ ...prev, roleCn: e.target.value }))}
                className="w-full rounded-none border border-slate-300 px-3 py-2 text-sm"
              />
            </Field>
            <Field label="Role (EN) *">
              <input
                value={form.roleEn}
                onChange={(e) => setForm((prev) => ({ ...prev, roleEn: e.target.value }))}
                className="w-full rounded-none border border-slate-300 px-3 py-2 text-sm"
              />
            </Field>
            <Field label="Avatar URL *">
              <ImageUploadField
                value={form.avatarUrl}
                onChange={(value) => setForm((prev) => ({ ...prev, avatarUrl: value }))}
                uploadScope="team"
              />
            </Field>
            <Field label="Profile URL">
              <input
                value={form.profileUrl}
                onChange={(e) => setForm((prev) => ({ ...prev, profileUrl: e.target.value }))}
                className="w-full rounded-none border border-slate-300 px-3 py-2 text-sm"
              />
            </Field>
            <Field label="Bio (CN)" className="md:col-span-2">
              <textarea
                rows={5}
                value={form.bioCn}
                onChange={(e) => setForm((prev) => ({ ...prev, bioCn: e.target.value }))}
                className="w-full rounded-none border border-slate-300 px-3 py-2 text-sm"
              />
            </Field>
            <Field label="Bio (EN) *" className="md:col-span-2">
              <textarea
                rows={5}
                value={form.bioEn}
                onChange={(e) => setForm((prev) => ({ ...prev, bioEn: e.target.value }))}
                className="w-full rounded-none border border-slate-300 px-3 py-2 text-sm"
              />
            </Field>
          </div>

          {form.avatarUrl && (
            <div className="mt-6 rounded-none border border-slate-200 bg-slate-50 p-4">
              <div className="mb-3 text-sm font-medium text-slate-700">
                {language === 'cn' ? '头像预览' : 'Avatar Preview'}
              </div>
              <img
                src={resolveMediaUrl(form.avatarUrl)}
                alt={form.nameEn || 'preview'}
                className="h-32 w-32 rounded-none bg-slate-200 object-cover"
              />
            </div>
          )}

          <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
            {!isCreating && selectedMember && (
              <button onClick={handleDelete} className={adminDangerButtonClass}>
                <Trash2 className="h-4 w-4" />
                {language === 'cn' ? '删除' : 'Delete'}
              </button>
            )}
            <button onClick={handleSave} className={adminPrimaryButtonClass}>
              <Save className="h-4 w-4" />
              {language === 'cn' ? '保存' : 'Save'}
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};

const Field: React.FC<{ label: string; className?: string; children: React.ReactNode }> = ({
  label,
  className,
  children,
}) => (
  <label className={className}>
    <div className="mb-1 text-sm font-medium text-slate-700">{label}</div>
    {children}
  </label>
);
