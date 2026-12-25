import React from 'react';
import { useLanguage } from '../../contexts/LanguageContext';
import { Settings, Shield, Globe, Bell, Database, Lock, Terminal } from 'lucide-react';

export const AdminSettings: React.FC = () => {
  const { language } = useLanguage();

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-none bg-slate-100 flex items-center justify-center">
          <Settings className="w-6 h-6 text-slate-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {language === 'cn' ? '系统设置' : 'System Settings'}
          </h1>
          <p className="text-sm text-slate-500">
            {language === 'cn' 
              ? '配置系统参数和全局选项' 
              : 'Configure system parameters and global options'}
          </p>
        </div>
      </div>

      {/* Settings Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <SettingCard
          icon={<Shield className="w-5 h-5 text-blue-600" />}
          title={language === 'cn' ? '安全设置' : 'Security'}
          description={language === 'cn' ? '密码策略、登录限制、2FA' : 'Password policy, login limits, 2FA'}
          color="bg-blue-50"
        />
        <SettingCard
          icon={<Globe className="w-5 h-5 text-emerald-600" />}
          title={language === 'cn' ? '站点配置' : 'Site Config'}
          description={language === 'cn' ? '网站标题、Logo、SEO设置' : 'Site title, logo, SEO settings'}
          color="bg-emerald-50"
        />
        <SettingCard
          icon={<Bell className="w-5 h-5 text-amber-600" />}
          title={language === 'cn' ? '通知设置' : 'Notifications'}
          description={language === 'cn' ? '邮件模板、推送通知' : 'Email templates, push notifications'}
          color="bg-amber-50"
        />
        <SettingCard
          icon={<Database className="w-5 h-5 text-violet-600" />}
          title={language === 'cn' ? '数据管理' : 'Data Management'}
          description={language === 'cn' ? '备份、恢复、数据清理' : 'Backup, restore, data cleanup'}
          color="bg-violet-50"
        />
        <SettingCard
          icon={<Lock className="w-5 h-5 text-rose-600" />}
          title={language === 'cn' ? '权限管理' : 'Permissions'}
          description={language === 'cn' ? '角色权限、访问控制' : 'Role permissions, access control'}
          color="bg-rose-50"
        />
        <SettingCard
          icon={<Terminal className="w-5 h-5 text-cyan-600" />}
          title={language === 'cn' ? '系统日志' : 'System Logs'}
          description={language === 'cn' ? '查看系统日志和错误记录' : 'View system logs and error records'}
          color="bg-cyan-50"
        />
      </div>
    </div>
  );
};

interface SettingCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  color: string;
}

const SettingCard: React.FC<SettingCardProps> = ({ icon, title, description, color }) => (
  <div className="bg-white border border-slate-200 rounded-none p-5 hover:shadow-md transition-shadow cursor-pointer">
    <div className={`w-10 h-10 rounded-none ${color} flex items-center justify-center mb-3`}>
      {icon}
    </div>
    <h3 className="font-semibold text-slate-900">{title}</h3>
    <p className="text-sm text-slate-500 mt-1">{description}</p>
  </div>
);
