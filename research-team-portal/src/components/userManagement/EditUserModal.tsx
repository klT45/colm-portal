import type React from 'react';
import { Eye, EyeOff } from 'lucide-react';
import type { InternalUser } from '../../services/adminUserService';
import { ModalShell } from '../admin/ModalShell';
import type { UserFormData } from './types';
import type { UserManagementText } from './translations';

interface EditUserModalProps {
  t: UserManagementText;
  language: 'cn' | 'en';
  selectedUser: InternalUser;
  formData: UserFormData;
  setFormData: React.Dispatch<React.SetStateAction<UserFormData>>;
  showPassword: boolean;
  setShowPassword: React.Dispatch<React.SetStateAction<boolean>>;
  loading: boolean;
  setShowEditModal: React.Dispatch<React.SetStateAction<boolean>>;
  onUpdate: () => void;
}

export const EditUserModal: React.FC<EditUserModalProps> = ({
  t,
  language,
  selectedUser,
  formData,
  setFormData,
  showPassword,
  setShowPassword,
  loading,
  setShowEditModal,
  onUpdate,
}) => {
  return (
        <ModalShell
          title={`${t.editUser} - ${selectedUser.username}`}
          onClose={() => setShowEditModal(false)}
          maxWidthClass="max-w-md"
          footer={
            <>
              <button
                onClick={() => setShowEditModal(false)}
                className="px-4 py-2 border border-slate-300 rounded-none text-slate-700 hover:bg-slate-50"
              >
                {t.cancel}
              </button>
              <button
                onClick={onUpdate}
                disabled={loading}
                className="px-4 py-2 bg-blue-600 text-white rounded-none hover:bg-blue-700 disabled:bg-slate-400"
              >
                {loading ? t.loading : t.save}
              </button>
            </>
          }
        >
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
        </ModalShell>
  );
};
