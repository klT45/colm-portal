import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Lock, MessageSquare, ShieldCheck, UserCircle2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';

export const Internal: React.FC = () => {
  const { user, isAdmin } = useAuth();
  const { t, language } = useLanguage();

  const cards = [
    {
      icon: <UserCircle2 className="h-5 w-5" />,
      title: language === 'cn' ? '当前身份' : 'Current identity',
      description:
        language === 'cn'
          ? '此页面面向已登录的内部成员，用于访问内部功能与协作入口。'
          : 'This page is for signed-in internal members to access internal features and collaboration entries.',
      value: user?.username || '-',
    },
    {
      icon: <MessageSquare className="h-5 w-5" />,
      title: language === 'cn' ? '内部交流' : 'Internal forum',
      description:
        language === 'cn'
          ? '进入内部讨论区，查看协作信息、共享资料与交流内容。'
          : 'Open the internal discussion area for collaboration notes, shared materials, and team discussion.',
      actionLabel: language === 'cn' ? '进入论坛' : 'Open forum',
      href: '/forum',
    },
    {
      icon: <ShieldCheck className="h-5 w-5" />,
      title: language === 'cn' ? '后台治理' : 'Admin governance',
      description:
        language === 'cn'
          ? '首页布局与内容管理已统一迁移到独立后台入口，不再通过内部页维护。'
          : 'Homepage layout and content management have been unified in the dedicated admin area instead of this internal page.',
      value: language === 'cn' ? '已迁移至 /admin/pages' : 'Moved to /admin/pages',
    },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="overflow-hidden rounded-none border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 bg-slate-950 px-6 py-8 text-white sm:px-8">
          <div className="inline-flex items-center gap-2 rounded-none border border-white/10 bg-white/10 px-3 py-1 text-xs font-medium uppercase tracking-[0.18em] text-slate-200">
            <Lock className="h-3.5 w-3.5" />
            {language === 'cn' ? '内部访问' : 'Internal access'}
          </div>
          <h1 className="mt-4 text-3xl font-bold tracking-tight">
            {t('internal.title')}
          </h1>
          <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-300">
            {language === 'cn'
              ? `仅内部成员可访问。当前登录用户：${user?.username || '-'}。`
              : `Internal members only. Current signed-in user: ${user?.username || '-'}.`}
          </p>
        </div>

        <div className="grid gap-6 px-6 py-8 sm:px-8 lg:grid-cols-3">
          {cards.map((card) => (
            <div key={card.title} className="rounded-none border border-slate-200 bg-slate-50 p-5">
              <div className="inline-flex rounded-none bg-white p-3 text-sky-700 shadow-sm">
                {card.icon}
              </div>
              <h2 className="mt-4 text-lg font-semibold text-slate-900">{card.title}</h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">{card.description}</p>

              {card.value ? (
                <div className="mt-4 rounded-none border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-900">
                  {card.value}
                </div>
              ) : null}

              {card.href ? (
                <Link
                  to={card.href}
                  className="mt-4 inline-flex items-center text-sm font-semibold text-slate-900 transition hover:text-sky-700"
                >
                  {card.actionLabel}
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              ) : null}
            </div>
          ))}
        </div>

        {isAdmin() ? (
          <div className="border-t border-slate-200 bg-slate-50 px-6 py-5 text-sm text-slate-600 sm:px-8">
            <Link to="/admin/pages" className="inline-flex items-center font-semibold text-slate-900 transition hover:text-sky-700">
              {language === 'cn' ? '前往首页内容管理后台' : 'Open homepage content admin'}
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </div>
        ) : null}
      </div>
    </div>
  );
};
