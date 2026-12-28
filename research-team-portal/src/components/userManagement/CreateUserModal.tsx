import type React from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { ModalShell } from '../admin/ModalShell';
import type { UserFormData } from './types';
import type { UserManagementText } from './translations';

interface CreateUserModalProps {
  t: UserManagementText;
  formData: UserFormData;
  setFormData: React.Dispatch<React.SetStateAction<UserFormData>>;
  showPassword: boolean;
  setShowPassword: React.Dispatch<React.SetStateAction<boolean>>;
  loading: boolean;
  createdUserInfo: { username: string; password: string } | null;
  setShowCreateModal: React.Dispatch<React.SetStateAction<boolean>>;
  setCreatedUserInfo: React.Dispatch<React.SetStateAction<{ username: string; password: string } | null>>;
  onCreate: () => void;
}

export const CreateUserModal: React.FC<CreateUserModalProps> = ({
  t,
  formData,
  setFormData,
  showPassword,
  setShowPassword,
  loading,
  createdUserInfo,
  setShowCreateModal,
  setCreatedUserInfo,
  onCreate,
}) => {
  return (
        <ModalShell
          title={t.addUser}
          onClose={() => setShowCreateModal(false)}
          maxWidthClass="max-w-md"
          footer={
            <>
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
                  onClick={onCreate}
                  disabled={loading || !formData.username || !formData.email || !formData.realName}
                  className="px-4 py-2 bg-blue-600 text-white rounded-none hover:bg-blue-700 disabled:bg-slate-400"
                >
                  {loading ? t.loading : t.create}
                </button>
              )}
            </>
          }
        >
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
        </ModalShell>
  );
};
