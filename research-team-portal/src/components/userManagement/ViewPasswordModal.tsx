import type React from 'react';
import type { InternalUser } from '../../services/adminUserService';
import { ModalShell } from '../admin/ModalShell';
import type { UserManagementText } from './translations';

interface ViewPasswordModalProps {
  t: UserManagementText;
  selectedUser: InternalUser;
  viewedPassword: string;
  setShowPasswordModal: React.Dispatch<React.SetStateAction<boolean>>;
}

export const ViewPasswordModal: React.FC<ViewPasswordModalProps> = ({
  t,
  selectedUser,
  viewedPassword,
  setShowPasswordModal,
}) => {
  return (
        <ModalShell
          title={`${t.viewPassword} - ${selectedUser.username}`}
          onClose={() => setShowPasswordModal(false)}
          maxWidthClass="max-w-md"
          bodyClassName="p-6"
          footerClassName="flex justify-end border-t border-slate-200 p-6"
          footer={
            <button
              onClick={() => setShowPasswordModal(false)}
              className="px-4 py-2 bg-blue-600 text-white rounded-none hover:bg-blue-700"
            >
              {t.close}
            </button>
          }
        >
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-none">
            <div className="text-sm text-slate-500 mb-2">{t.password}</div>
            <div className="font-mono text-lg text-slate-900 break-all">{viewedPassword}</div>
          </div>
          <p className="text-xs text-slate-500 mt-3">{t.viewPasswordTip}</p>
        </ModalShell>
  );
};
