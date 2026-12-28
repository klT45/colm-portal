import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { adminUserService, type InternalUser, type RegisteredUser } from '../../services/adminUserService';
import {
  Users,
  FileText,
  ArrowRight,
  CheckCircle,
  AlertCircle,
  Clock,
  Globe,
  Folder,
  Monitor,
} from 'lucide-react';

interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  color: string;
}

const StatCard: React.FC<StatCardProps> = ({ icon, label, value, color }) => (
  <div className="bg-white rounded-none border border-slate-200 p-5 hover:shadow-md transition-shadow">
    <div className="flex items-start justify-between">
      <div className={`w-10 h-10 rounded-none flex items-center justify-center ${color}`}>
        {icon}
      </div>
    </div>
    <div className="mt-4">
      <p className="text-2xl font-bold text-slate-900">{value}</p>
      <p className="text-sm text-slate-500 mt-0.5">{label}</p>
    </div>
  </div>
);

interface QuickActionProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  onClick: () => void;
  color: string;
}

const QuickAction: React.FC<QuickActionProps> = ({ icon, title, description, onClick, color }) => (
  <button
    onClick={onClick}
    className="w-full bg-white rounded-none border border-slate-200 p-4 text-left hover:border-blue-300 hover:shadow-md transition-all group"
  >
    <div className="flex items-start gap-4">
      <div className={`w-11 h-11 rounded-none flex items-center justify-center flex-shrink-0 ${color}`}>
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-slate-900 group-hover:text-blue-600 transition-colors">{title}</h3>
          <ArrowRight size={16} className="text-slate-400 group-hover:text-blue-500 transition-colors" />
        </div>
        <p className="text-sm text-slate-500 mt-1 line-clamp-2">{description}</p>
      </div>
    </div>
  </button>
);

export const AdminDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { language } = useLanguage();
  const [users, setUsers] = useState<(InternalUser | RegisteredUser)[]>([]);
  const [internalCount, setInternalCount] = useState(0);
  const [failed, setFailed] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [internal, registered] = await Promise.all([
          adminUserService.listInternalUsers(), adminUserService.listRegisteredUsers(),
        ]);
        setInternalCount(internal.length);
        setUsers([...internal, ...registered].sort((a, b) => (b.createdAt ?? '').localeCompare(a.createdAt ?? '')));
      } catch {
        setFailed(true);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const unavailable = loading || failed;
  const totalUsers = unavailable ? '—' : users.length;
  const activeUsers = unavailable ? '—' : users.filter(u => u.status === 1).length;
  const recentUsers = users.slice(0, 5);

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-slate-900 to-slate-800 rounded-none p-6 lg:p-8 text-white">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Globe className="w-5 h-5 text-blue-400" />
              <span className="text-sm font-medium text-slate-300">{language === 'cn' ? '管理员控制台' : 'Admin Console'}</span>
            </div>
            <h1 className="text-2xl lg:text-3xl font-bold">
              {language === 'cn' ? '欢迎回来，' : 'Welcome back, '} {user?.realName || user?.username}
            </h1>
            <p className="text-slate-300 mt-2 max-w-xl">
              {language === 'cn' 
                ? '这里是系统管理仪表板。您可以管理用户、配置页面内容以及管理文档资料。'
                : 'This is the system administration dashboard. You can manage users, configure page content, and manage documents.'}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="bg-white/10 backdrop-blur-sm rounded-none p-4 text-center min-w-[100px]">
              <p className="text-2xl font-bold">{totalUsers}</p>
              <p className="text-xs text-slate-300">{language === 'cn' ? '总用户' : 'Total Users'}</p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-none p-4 text-center min-w-[100px]">
              <p className="text-2xl font-bold text-emerald-300">{activeUsers}</p>
              <p className="text-xs text-slate-300">{language === 'cn' ? '已启用' : 'Enabled'}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={<Users className="w-5 h-5 text-blue-600" />}
          label={language === 'cn' ? '总用户数' : 'Total Users'}
          value={totalUsers}
          color="bg-blue-100"
        />
        <StatCard
          icon={<CheckCircle className="w-5 h-5 text-emerald-600" />}
          label={language === 'cn' ? '已启用用户' : 'Enabled Users'}
          value={activeUsers}
          color="bg-emerald-100"
        />
        <StatCard
          icon={<Users className="w-5 h-5 text-violet-600" />}
          label={language === 'cn' ? '内部账号（含管理员）' : 'Internal incl. admins'}
          value={unavailable ? '—' : internalCount}
          color="bg-violet-100"
        />
        <StatCard
          icon={<Users className="w-5 h-5 text-amber-600" />}
          label={language === 'cn' ? '注册用户' : 'Registered Users'}
          value={unavailable ? '—' : users.length - internalCount}
          color="bg-amber-100"
        />
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-lg font-semibold text-slate-900 mb-4">
          {language === 'cn' ? '快速操作' : 'Quick Actions'}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <QuickAction
            icon={<Users className="w-5 h-5 text-blue-600" />}
            title={language === 'cn' ? '管理用户' : 'Manage Users'}
            description={language === 'cn' ? '添加、编辑或删除系统用户，管理用户权限和角色。' : 'Add, edit or delete system users. Manage user permissions and roles.'}
            onClick={() => navigate('/admin/users')}
            color="bg-blue-50"
          />
          <QuickAction
            icon={<FileText className="w-5 h-5 text-emerald-600" />}
            title={language === 'cn' ? '页面管理' : 'Page Management'}
            description={language === 'cn' ? '编辑网站首页内容，管理轮播图、统计数据和新闻模块。' : 'Edit website homepage content, manage banners, stats and news modules.'}
            onClick={() => navigate('/admin/pages')}
            color="bg-emerald-50"
          />
          <QuickAction
            icon={<Folder className="w-5 h-5 text-amber-600" />}
            title={language === 'cn' ? '文档资料管理' : 'Document Management'}
            description={language === 'cn' ? '管理文档资料类型和文档列表。' : 'Manage document types and document list.'}
            onClick={() => navigate('/admin/docs')}
            color="bg-amber-50"
          />
          <QuickAction
            icon={<Monitor className="w-5 h-5 text-cyan-600" />}
            title={language === 'cn' ? '软件资料管理' : 'Software Management'}
            description={language === 'cn' ? '管理软件资料列表。' : 'Manage software list.'}
            onClick={() => navigate('/admin/docs')}
            color="bg-cyan-50"
          />
        </div>
      </div>

      {/* Recent Users */}
      <div className="bg-white rounded-none border border-slate-200">
        <div className="p-5 border-b border-slate-100 flex flex-wrap gap-3 items-center justify-between">
          <h3 className="font-semibold text-slate-900 flex items-center gap-2">
            <Clock className="w-4 h-4 text-slate-400" />
            {language === 'cn' ? '最近添加的用户' : 'Recently Added Users'}
          </h3>
          <button
            onClick={() => navigate('/admin/users')}
            className="text-sm text-blue-600 hover:text-blue-700 font-medium"
          >
            {language === 'cn' ? '内部账号' : 'Internal users'}
          </button>
          <button onClick={() => navigate('/admin/registered-users')} className="text-sm font-medium text-blue-600 hover:text-blue-700">
            {language === 'cn' ? '注册用户' : 'Registered users'}
          </button>
        </div>
        <div className="divide-y divide-slate-100">
          {loading ? (
            <div className="p-8 text-center text-slate-500">
              {language === 'cn' ? '加载中...' : 'Loading...'}
            </div>
          ) : failed ? (
            <p role="alert" className="bg-red-50 p-4 text-red-600">{language === 'cn' ? '用户统计加载失败' : 'Failed to load user statistics'}</p>
          ) : recentUsers.length > 0 ? (
            recentUsers.map((user) => (
              <div key={user.id} className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-none bg-slate-100 flex items-center justify-center text-slate-600 font-medium text-sm">
                    {user.realName?.[0] || user.username?.[0]?.toUpperCase()}
                  </div>
                  <div>
                    <p className="font-medium text-slate-900">{user.realName || user.username}</p>
                    <p className="text-sm text-slate-500">{user.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`text-xs px-2 py-1 rounded-none ${
                    user.status === 1
                      ? 'bg-emerald-100 text-emerald-700' 
                      : 'bg-slate-100 text-slate-600'
                  }`}>
                    {user.status === 1
                      ? (language === 'cn' ? '已启用' : 'Enabled')
                      : (language === 'cn' ? '未激活' : 'Inactive')
                    }
                  </span>
                  <span className="text-xs text-slate-400">
                    {user.lastLoginAt 
                      ? new Date(user.lastLoginAt).toLocaleDateString(language === 'cn' ? 'zh-CN' : 'en-US')
                      : (language === 'cn' ? '从未登录' : 'Never')
                    }
                  </span>
                </div>
              </div>
            ))
          ) : (
            <div className="p-8 text-center text-slate-500">
              {language === 'cn' ? '暂无用户数据' : 'No user data'}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
