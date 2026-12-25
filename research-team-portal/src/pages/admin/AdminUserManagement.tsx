import React from 'react';
import { UserManagement } from '../../components/UserManagement';
import { useLanguage } from '../../contexts/LanguageContext';
import { Users, Shield } from 'lucide-react';

export const AdminUserManagement: React.FC = () => {
  const { language } = useLanguage();

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-none bg-blue-100 flex items-center justify-center">
            <Users className="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              {language === 'cn' ? '用户管理' : 'User Management'}
            </h1>
            <p className="text-sm text-slate-500">
              {language === 'cn' 
                ? '管理系统用户账号、权限和角色' 
                : 'Manage system user accounts, permissions and roles'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-amber-50 text-amber-700 rounded-none text-sm">
          <Shield className="w-4 h-4" />
          <span>{language === 'cn' ? '管理员权限' : 'Admin Access'}</span>
        </div>
      </div>

      {/* User Management Component */}
      <UserManagement />
    </div>
  );
};
