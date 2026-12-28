import React, { useEffect, useState } from 'react';
import { Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import {
  Bell,
  BookOpen,
  Box,
  ChevronRight,
  ClipboardList,
  LibraryBig,
  ContactRound,
  FileText,
  Globe,
  HardDrive,
  IdCard,
  Mail,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  Users,
  X,
} from 'lucide-react';

interface AdminNavItem {
  key: string;
  label: string;
  labelEn: string;
  icon: React.ReactNode;
  path: string;
}

export const AdminLayout: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAdmin, logout } = useAuth();
  const { language, setLanguage } = useLanguage();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  if (!isAdmin()) {
    return <Navigate to="/" replace />;
  }

  const navItems: AdminNavItem[] = [
    {
      key: 'dashboard',
      label: '仪表盘',
      labelEn: 'Dashboard',
      icon: <LayoutDashboard size={18} />,
      path: '/admin',
    },
    {
      key: 'datasets',
      label: '数据集管理',
      labelEn: 'Dataset Management',
      icon: <HardDrive size={18} />,
      path: '/admin/datasets',
    },
    {
      key: 'models',
      label: '模式管理',
      labelEn: 'Model Management',
      icon: <Box size={18} />,
      path: '/admin/models',
    },
    {
      key: 'users',
      label: '用户管理',
      labelEn: 'User Management',
      icon: <Users size={18} />,
      path: '/admin/users',
    },
    {
      key: 'registered-users',
      label: '注册用户信息',
      labelEn: 'Registered Users',
      icon: <IdCard size={18} />,
      path: '/admin/registered-users',
    },
    {
      key: 'pages',
      label: '页面管理',
      labelEn: 'Page Management',
      icon: <FileText size={18} />,
      path: '/admin/pages',
    },
    {
      key: 'team',
      label: '团队成员',
      labelEn: 'Team Members',
      icon: <ContactRound size={18} />,
      path: '/admin/team',
    },
    {
      key: 'meeting-notices',
      label: '\u7ec4\u4f1a\u901a\u77e5',
      labelEn: 'Meeting Notices',
      icon: <Bell size={18} />,
      path: '/admin/meeting-notices',
    },
    {
      key: 'training',
      label: '培训管理',
      labelEn: 'Training Management',
      icon: <ClipboardList size={18} />,
      path: '/admin/training',
    },
    {
      key: 'research',
      label: '论文与科研项目',
      labelEn: 'Publications & Projects',
      icon: <LibraryBig size={18} />,
      path: '/admin/research',
    },
    {
      key: 'docs',
      label: '文档资料管理',
      labelEn: 'Document Management',
      icon: <BookOpen size={18} />,
      path: '/admin/docs',
    },
    {
      key: 'mail-templates',
      label: '站内信模板',
      labelEn: 'Mail Templates',
      icon: <Mail size={18} />,
      path: '/admin/mail-templates',
    },
  ];

  const currentPath = location.pathname;
  const activeItem =
    navItems
      .slice()
      .sort((a, b) => b.path.length - a.path.length)
      .find((item) => currentPath === item.path || currentPath.startsWith(`${item.path}/`)) || navItems[0];

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const openSiteInNewTab = () => {
    window.open('/', '_blank', 'noopener,noreferrer');
  };

  const toggleLanguage = () => {
    setLanguage(language === 'en' ? 'cn' : 'en');
  };

  return (
    <div className="flex min-h-screen bg-slate-50 font-sans text-slate-900">
      <aside className="fixed hidden h-full w-64 flex-col border-r border-slate-800 bg-slate-900 lg:flex">
        <div className="flex h-16 items-center border-b border-slate-800 px-6">
          <Globe className="mr-3 h-6 w-6 text-blue-400" />
          <div className="border-l border-slate-700 pl-3">
            <h1 className="text-sm font-semibold text-slate-100">
              {language === 'cn' ? '管理控制台' : 'Admin Console'}
            </h1>
            <p className="text-xs text-slate-400">Management System</p>
          </div>
        </div>

        <nav className="flex-1 py-4">
          {navItems.map((item) => {
            const isActive = activeItem.key === item.key;
            return (
              <button
                key={item.key}
                onClick={() => navigate(item.path)}
                className={`flex w-full items-center px-6 py-3 text-sm transition-colors ${
                  isActive ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <span className={`mr-3 ${isActive ? 'text-blue-200' : 'text-slate-400'}`}>{item.icon}</span>
                <span className="font-medium">{language === 'cn' ? item.label : item.labelEn}</span>
                {isActive && <ChevronRight className="ml-auto h-4 w-4" />}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-slate-800 p-4">
          <div className="mb-3 flex items-center">
            <div className="flex h-9 w-9 items-center justify-center rounded-none bg-blue-600 text-sm font-semibold text-white">
              {user?.realName?.[0] || user?.username?.[0]?.toUpperCase() || 'A'}
            </div>
            <div className="ml-3 min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-slate-100">{user?.realName || user?.username}</p>
              <p className="truncate text-xs text-slate-400">{user?.email}</p>
            </div>
          </div>
          <div className="space-y-2">
            <button
              onClick={openSiteInNewTab}
              className="w-full rounded-none px-3 py-2 text-left text-xs font-medium text-slate-300 transition-colors hover:bg-slate-800 hover:text-white"
            >
              {language === 'cn' ? '返回网站' : 'Back to Site'}
            </button>
            <button
              onClick={handleLogout}
              className="flex w-full items-center gap-2 rounded-none px-3 py-2 text-left text-xs font-medium text-red-400 transition-colors hover:bg-red-950/30 hover:text-red-300"
            >
              <LogOut size={14} />
              {language === 'cn' ? '退出登录' : 'Logout'}
            </button>
          </div>
        </div>
      </aside>

      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900 lg:hidden">
          <div className="flex h-16 items-center justify-between border-b border-slate-800 px-4">
            <div className="flex items-center">
              <Globe className="mr-3 h-6 w-6 text-blue-400" />
              <span className="font-semibold text-slate-100">{language === 'cn' ? '管理控制台' : 'Admin'}</span>
            </div>
            <button onClick={() => setIsMobileMenuOpen(false)} className="p-2 text-slate-400 hover:text-white">
              <X size={24} />
            </button>
          </div>
          <nav className="p-4">
            {navItems.map((item) => {
              const isActive = activeItem.key === item.key;
              return (
                <button
                  key={item.key}
                  onClick={() => {
                    navigate(item.path);
                    setIsMobileMenuOpen(false);
                  }}
                  className={`mb-2 flex w-full items-center rounded-none px-4 py-3 text-sm ${
                    isActive ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <span className="mr-3">{item.icon}</span>
                  <span className="font-medium">{language === 'cn' ? item.label : item.labelEn}</span>
                </button>
              );
            })}
          </nav>
          <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-slate-800">
            <button onClick={handleLogout} className="w-full rounded-none bg-red-600 py-2 font-medium text-white">
              {language === 'cn' ? '退出登录' : 'Logout'}
            </button>
          </div>
        </div>
      )}

      <div className="ml-0 flex min-h-screen flex-1 flex-col lg:ml-64">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 lg:px-6">
          <div className="flex items-center">
            <button onClick={() => setIsMobileMenuOpen(true)} className="-ml-2 mr-2 p-2 text-slate-600 hover:text-slate-900 lg:hidden">
              <Menu size={20} />
            </button>
            <div className="hidden items-center text-sm text-slate-500 sm:flex">
              <span>{language === 'cn' ? '管理员' : 'Administrator'}</span>
              <ChevronRight className="mx-2 h-4 w-4" />
              <span className="font-medium text-blue-600">{language === 'cn' ? activeItem.label : activeItem.labelEn}</span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={toggleLanguage}
              className="flex items-center gap-1 rounded-none px-3 py-1.5 text-sm text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
            >
              <Globe size={16} />
              <span>{language === 'cn' ? '中文' : 'EN'}</span>
            </button>

            <button className="relative rounded-none p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700">
              <Bell size={18} />
              <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-red-500" />
            </button>

            <div className="hidden font-mono text-sm text-slate-500 lg:block">
              {currentTime.toLocaleTimeString(language === 'cn' ? 'zh-CN' : 'en-US', {
                hour12: false,
                hour: '2-digit',
                minute: '2-digit',
              })}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-6">
          <Outlet />
        </main>

        <footer className="border-t border-slate-200 bg-white px-4 py-4 lg:px-6">
          <div className="flex flex-col items-center justify-between text-xs text-slate-500 sm:flex-row">
            <p>Research Team Portal - Admin System</p>
            <p className="mt-1 sm:mt-0">{language === 'cn' ? '仅限授权访问' : 'Authorized Access Only'}</p>
          </div>
        </footer>
      </div>
    </div>
  );
};
