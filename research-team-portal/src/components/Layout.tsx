import React, { useEffect, useState } from 'react';
import { NAV_ITEMS } from '../constants';
import { RoutePath } from '../types';
import {
  ChevronDown,
  Github,
  Globe,
  HelpCircle,
  LogOut,
  Mail,
  Menu,
  Search,
  User,
  X,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useSecondaryNav } from '../contexts/SecondaryNavContext';
import { useAuth } from '../contexts/AuthContext';
import { AlertDialog } from './ui/AlertDialog';
import { trainingService, TrainingRegistrationStatus } from '../services/trainingService';
import { mailService } from '../services/mailService';

interface LayoutProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  children: React.ReactNode;
}

const REVIEW_NOTICE_STORAGE_KEY = 'training-review-notice-seen';

const getSeenReviewNoticeIds = (userId?: number | string | null): Set<string> => {
  if (userId == null) return new Set();
  try {
    const raw = localStorage.getItem(`${REVIEW_NOTICE_STORAGE_KEY}:${userId}`);
    const parsed = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(parsed) ? parsed.map(String) : []);
  } catch {
    return new Set();
  }
};

const markReviewNoticeSeen = (userId: number | string, registrationId: number | string) => {
  const seen = getSeenReviewNoticeIds(userId);
  seen.add(String(registrationId));
  localStorage.setItem(`${REVIEW_NOTICE_STORAGE_KEY}:${userId}`, JSON.stringify(Array.from(seen)));
};

export const Layout: React.FC<LayoutProps> = ({ currentPath, onNavigate, children }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [reviewNotice, setReviewNotice] = useState<TrainingRegistrationStatus | null>(null);
  const [unreadMailCount, setUnreadMailCount] = useState(0);
  const { language, setLanguage, t } = useLanguage();
  const {
    items: secondaryItems,
    activeKey: secondaryActiveKey,
    setActiveKey: setSecondaryActiveKey,
    clear: clearSecondaryNav,
  } = useSecondaryNav();
  const { user, isAuthenticated, logout, isAdmin } = useAuth();

  useEffect(() => {
    if (!isAuthenticated || !user?.id) {
      setReviewNotice(null);
      setUnreadMailCount(0);
      return;
    }

    let cancelled = false;
    const loadReviewNotice = () => {
      trainingService.listMyRegistrations()
        .then((items) => {
          if (cancelled) return;
          const seen = getSeenReviewNoticeIds(user.id);
          const pendingNotice = (items || []).find((item) => {
            const reviewedByAdmin = item.reviewAt && (item.reviewStatus === '2' || item.reviewStatus === '-1');
            return Boolean(reviewedByAdmin) && !seen.has(String(item.id));
          });
          setReviewNotice((current) => current || pendingNotice || null);
        })
        .catch(() => {
          /* 审核提示失败不影响页面主流程 */
        });
    };

    const loadUnreadMail = () => {
      mailService.unreadCount()
        .then((result) => {
          if (!cancelled) setUnreadMailCount(result?.unreadCount || 0);
        })
        .catch(() => {
          /* 未读数失败不影响页面主流程 */
        });
    };

    loadReviewNotice();
    loadUnreadMail();
    const onMailChanged = () => loadUnreadMail();
    window.addEventListener('mail:changed', onMailChanged);
    const timer = window.setInterval(() => {
      loadReviewNotice();
      loadUnreadMail();
    }, 30000);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
      window.removeEventListener('mail:changed', onMailChanged);
    };
  }, [isAuthenticated, user?.id]);

  const closeReviewNotice = () => {
    if (user?.id && reviewNotice?.id != null) {
      markReviewNoticeSeen(user.id, reviewNotice.id);
    }
    setReviewNotice(null);
  };

  const primaryNavItems = NAV_ITEMS.filter((item) => {
    if (item.path === RoutePath.FORUM) {
      return user?.role === 'internal' || user?.role === 'admin';
    }
    return true;
  });

  const navItems = isAdmin()
    ? [...primaryNavItems, { label: 'nav.management', path: '/admin' as any }]
    : primaryNavItems;

  const toggleLanguage = () => {
    setLanguage(language === 'en' ? 'cn' : 'en');
  };

  const handleLogout = () => {
    logout();
    setShowUserMenu(false);
  };

  const getRoleLabel = (role: string) => {
    const roleMap: Record<string, string> = {
      guest: t('user.role.guest'),
      user: t('user.role.user'),
      internal: t('user.role.internal'),
      admin: t('user.role.admin'),
    };
    return roleMap[role] || role;
  };

  const isCurrentNavItem = (path: RoutePath | string) => {
    if (path === RoutePath.HOME) {
      return currentPath === RoutePath.HOME;
    }
    return currentPath === path || currentPath.startsWith(`${path}/`);
  };

  useEffect(() => {
    const shouldShowSecondary =
      currentPath === RoutePath.ABOUT ||
      currentPath === RoutePath.PRODUCTS ||
      currentPath === RoutePath.TRAINING_CLASS ||
      currentPath.startsWith(`${RoutePath.TRAINING_CLASS}/`) ||
      currentPath === RoutePath.PUBLICATIONS;

    if (!shouldShowSecondary) {
      clearSecondaryNav();
    }
  }, [currentPath, clearSecondaryNav]);

  const showSecondaryNav = secondaryItems.length > 0;
  const compactBrandTitle = 'LAIRG';
  const compactBrandSubtitle = language === 'cn' ? '中山大学' : 'Sun Yat-sen University';

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-[60] border-b border-slate-800 bg-slate-950/95 text-slate-100 backdrop-blur">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <div className="flex h-[72px] items-center justify-between gap-4 lg:hidden">
            <button
              onClick={() => onNavigate(RoutePath.HOME)}
              className="flex min-w-0 items-center gap-3 text-left"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-slate-700 bg-slate-900">
                <Globe className="h-5 w-5 text-sky-300" />
              </div>
              <div className="min-w-0">
                <div className="truncate text-sm font-semibold text-white">{t('header.brandTitle')}</div>
                <div className="truncate text-xs text-slate-400">{t('header.brandSubtitle')}</div>
              </div>
            </button>

            <button
              className="rounded-md p-2 text-slate-100 transition hover:bg-slate-900"
              onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            >
              {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>

          <div className="hidden lg:grid lg:min-h-[76px] lg:grid-cols-[minmax(160px,190px)_minmax(0,1fr)_auto] lg:items-center lg:gap-5 xl:grid-cols-[minmax(170px,210px)_minmax(0,1fr)_auto]">
            <button
              onClick={() => onNavigate(RoutePath.HOME)}
              className="flex min-w-0 items-center gap-2.5 text-left"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-700 bg-slate-900">
                <Globe className="h-4 w-4 text-sky-300" />
              </div>
              <div className="min-w-0">
                <div className="text-base font-semibold tracking-[0.08em] text-white">
                  {compactBrandTitle}
                </div>
                <div className="truncate text-[11px] font-medium text-slate-400">{compactBrandSubtitle}</div>
              </div>
            </button>

            <nav className="nav-scrollbar-none flex min-w-0 items-stretch justify-center gap-1 overflow-x-auto xl:gap-1.5">
              {navItems.map((item) => (
                <button
                  key={item.path}
                  onClick={() => onNavigate(item.path)}
                  className={`relative flex min-h-[76px] shrink-0 items-center whitespace-nowrap px-3.5 text-center text-sm font-medium transition-colors duration-200 xl:px-[18px] ${
                    isCurrentNavItem(item.path)
                      ? 'text-white after:absolute after:inset-x-2 after:bottom-0 after:h-0.5 after:bg-sky-400'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {t(item.label)}
                </button>
              ))}
            </nav>

            <div className="flex items-center justify-end gap-2 xl:gap-3">
              <button
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-700 bg-slate-900 text-slate-300 transition hover:border-slate-500 hover:text-white"
                aria-label={t('header.search')}
              >
                <Search className="h-4 w-4" />
              </button>

              <button
                onClick={toggleLanguage}
                className="min-w-[104px] whitespace-nowrap rounded-full border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-300 transition hover:border-slate-500 hover:text-white"
              >
                {language === 'cn' ? '中文 / EN' : 'EN / 中文'}
              </button>

              {isAuthenticated && (
                <button
                  onClick={() => onNavigate(RoutePath.MAIL)}
                  className="relative inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-700 bg-slate-900 text-slate-300 transition hover:border-slate-500 hover:text-white"
                  aria-label={t('user.mail')}
                >
                  <Mail className="h-4 w-4" />
                  {unreadMailCount > 0 && (
                    <span className="absolute -right-0.5 -top-0.5 inline-flex min-w-[18px] items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-semibold leading-4 text-white">
                      {unreadMailCount > 99 ? '99+' : unreadMailCount}
                    </span>
                  )}
                </button>
              )}

              <button className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-700 bg-slate-900 text-slate-400 transition hover:border-slate-500 hover:text-white">
                <HelpCircle className="h-4 w-4" />
              </button>

              {isAuthenticated && user ? (
                <div className="relative">
                  <button
                    onClick={() => setShowUserMenu((prev) => !prev)}
                    className="flex items-center gap-2 rounded-full border border-slate-700 bg-slate-900 px-2.5 py-2 text-sm text-slate-200 transition hover:border-slate-500"
                  >
                    <div className="flex h-7 w-7 items-center justify-center rounded-full bg-sky-600 text-xs font-semibold text-white">
                      {user.realName?.[0] || user.username[0].toUpperCase()}
                    </div>
                    <span className="hidden max-w-[112px] truncate xl:block 2xl:max-w-[144px]">
                      {user.realName || user.username}
                    </span>
                    <ChevronDown className={`h-4 w-4 transition ${showUserMenu ? 'rotate-180' : ''}`} />
                  </button>

                  {showUserMenu && (
                    <>
                      <div className="fixed inset-0 z-40" onClick={() => setShowUserMenu(false)} />
                      <div className="absolute right-0 top-full z-50 mt-2 w-56 rounded-lg border border-slate-200 bg-white py-2 shadow-xl">
                        <div className="border-b border-slate-100 px-4 py-3">
                          <p className="text-sm font-medium text-slate-900">{user.realName || user.username}</p>
                          <p className="text-xs text-slate-500">{user.email}</p>
                          <span className="mt-1 inline-block rounded-full bg-sky-100 px-2 py-0.5 text-xs text-sky-700">
                            {getRoleLabel(user.role)}
                          </span>
                        </div>
                        <button
                          onClick={() => {
                            setShowUserMenu(false);
                            onNavigate(RoutePath.PROFILE);
                          }}
                          className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-slate-700 hover:bg-slate-50"
                        >
                          <User className="h-4 w-4" />
                          {t('user.profile')}
                        </button>
                        <button
                          onClick={() => {
                            setShowUserMenu(false);
                            onNavigate(RoutePath.MAIL);
                          }}
                          className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-slate-700 hover:bg-slate-50"
                        >
                          <Mail className="h-4 w-4" />
                          {t('user.mail')}
                          {unreadMailCount > 0 && (
                            <span className="ml-auto rounded-full bg-rose-500 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                              {unreadMailCount > 99 ? '99+' : unreadMailCount}
                            </span>
                          )}
                        </button>
                        <button
                          onClick={handleLogout}
                          className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50"
                        >
                          <LogOut className="h-4 w-4" />
                          {t('user.logout')}
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ) : (
                <button
                  onClick={() => onNavigate(RoutePath.LOGIN)}
                  className="inline-flex items-center whitespace-nowrap rounded-full bg-sky-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-sky-400"
                >
                  {t('header.login')}
                  <User className="ml-2 h-4 w-4" />
                </button>
              )}
            </div>
          </div>

          {showSecondaryNav && (
            <div className="hidden border-y border-slate-800 bg-slate-900/45 lg:block">
              <div className="nav-scrollbar-none flex min-h-[58px] items-stretch justify-center gap-6 overflow-x-auto px-4 lg:gap-8">
                {secondaryItems.map((item) => (
                  <button
                    key={item.key}
                    onClick={() => {
                      if (secondaryActiveKey === item.key) {
                        window.dispatchEvent(
                          new CustomEvent('secondary-nav:reselect', {
                            detail: { key: item.key },
                          })
                        );
                      }
                      setSecondaryActiveKey(item.key);
                    }}
                    className={`relative flex shrink-0 items-center px-3 text-center text-[15px] font-semibold transition-colors duration-200 xl:px-5 ${
                      secondaryActiveKey === item.key
                        ? 'text-white after:absolute after:inset-x-1 after:bottom-0 after:h-0.5 after:bg-sky-400'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {t(item.label)}
                  </button>
                ))}
              </div>
            </div>
          )}

          {showSecondaryNav && (
            <div className="border-t border-slate-800 bg-slate-900/50 lg:hidden">
              <div className="nav-scrollbar-none flex min-h-[50px] items-stretch gap-5 overflow-x-auto px-1">
                {secondaryItems.map((item) => (
                  <button
                    key={item.key}
                    onClick={() => {
                      if (secondaryActiveKey === item.key) {
                        window.dispatchEvent(
                          new CustomEvent('secondary-nav:reselect', {
                            detail: { key: item.key },
                          })
                        );
                      }
                      setSecondaryActiveKey(item.key);
                    }}
                    className={`relative flex shrink-0 items-center px-2 text-sm font-semibold transition-colors duration-200 ${
                      secondaryActiveKey === item.key
                        ? 'text-white after:absolute after:inset-x-1 after:bottom-0 after:h-0.5 after:bg-sky-400'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {t(item.label)}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {isMobileMenuOpen && (
          <div className="border-t border-slate-800 bg-slate-950 lg:hidden">
            <div className="mx-auto max-w-[1440px] px-4 py-4 sm:px-6">
              <div className="mb-3 flex items-center justify-between gap-3">
                <div className="relative flex-1">
                  <input
                    type="text"
                    placeholder={t('header.search')}
                    className="w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 pr-9 text-sm text-slate-100 placeholder:text-slate-500 focus:border-slate-500 focus:outline-none"
                  />
                  <Search className="absolute right-3 top-2.5 h-4 w-4 text-slate-500" />
                </div>
                <button
                  onClick={toggleLanguage}
                  className="min-w-[92px] whitespace-nowrap rounded-md border border-slate-700 px-3 py-2 text-xs font-semibold text-slate-300"
                >
                  {language === 'cn' ? '中文 / EN' : 'EN / 中文'}
                </button>
              </div>

              <div className="space-y-1">
                {navItems.map((item) => (
                  <button
                    key={item.path}
                    onClick={() => {
                      onNavigate(item.path);
                      setIsMobileMenuOpen(false);
                    }}
                    className={`block w-full border-l-2 px-4 py-3.5 text-left text-sm font-medium transition-colors ${
                      isCurrentNavItem(item.path)
                        ? 'border-sky-400 bg-slate-900 text-white'
                        : 'border-transparent text-slate-300 hover:border-slate-600 hover:bg-slate-900 hover:text-white'
                    }`}
                  >
                    {t(item.label)}
                  </button>
                ))}

                {!isAuthenticated && (
                  <button
                    onClick={() => {
                      onNavigate(RoutePath.LOGIN);
                      setIsMobileMenuOpen(false);
                    }}
                    className="mt-2 inline-flex w-full items-center justify-center rounded-md bg-sky-500 px-4 py-3 text-sm font-semibold text-slate-950"
                  >
                    {t('header.login')}
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </header>

      <main id="app-main" className="flex-grow overflow-x-clip">{children}</main>

      <footer className="border-t border-slate-800 bg-slate-950 py-14 text-slate-400">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 md:grid-cols-4">
            <div className="md:col-span-2">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-700 bg-slate-900">
                  <Globe className="h-5 w-5 text-sky-300" />
                </div>
                <div>
                  <div className="text-base font-semibold text-white">{t('header.brandTitle')}</div>
                  <div className="text-sm text-slate-500">{t('header.brandSubtitle')}</div>
                </div>
              </div>
              <p className="mt-5 max-w-2xl text-sm leading-7 text-slate-400">{t('footer.aboutDesc')}</p>
              <div className="mt-6 flex items-center gap-3">
                <a
                  href="https://github.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-700 bg-slate-900 text-white transition hover:border-slate-500 hover:bg-slate-800"
                  aria-label="GitHub"
                >
                  <Github className="h-4 w-4" />
                </a>
              </div>
            </div>

            <div>
              <h4 className="text-sm font-semibold uppercase tracking-[0.18em] text-white">{t('footer.quickLinks')}</h4>
              <ul className="mt-4 space-y-3 text-sm">
                <li><button onClick={() => onNavigate(RoutePath.HOME)} className="transition hover:text-white">{t('nav.home')}</button></li>
                <li><button onClick={() => onNavigate(RoutePath.ABOUT)} className="transition hover:text-white">{t('nav.about')}</button></li>
                <li><button onClick={() => onNavigate(RoutePath.PRODUCTS)} className="transition hover:text-white">{t('nav.products')}</button></li>
                <li><button onClick={() => onNavigate(RoutePath.PUBLICATIONS)} className="transition hover:text-white">{t('nav.publications')}</button></li>
                <li><button onClick={() => onNavigate(RoutePath.LEARNING)} className="transition hover:text-white">{t('nav.learning')}</button></li>
              </ul>
            </div>

            <div>
              <h4 className="text-sm font-semibold uppercase tracking-[0.18em] text-white">{t('footer.contact')}</h4>
              <div className="mt-4 space-y-4 text-sm leading-7">
                <div>{t('footer.address')}</div>
                <div className="text-white">{t('footer.email')}</div>
                <div>{language === 'cn' ? '友情链接：中山大学大气科学学院' : 'Related link: School of Atmospheric Sciences, Sun Yat-sen University'}</div>
              </div>
            </div>
          </div>

          <div className="mt-12 border-t border-slate-800 pt-6 text-xs text-slate-500">
            {t('footer.rights')}
          </div>
        </div>
      </footer>

      {reviewNotice ? (
        <AlertDialog
          type={reviewNotice.reviewStatus === '2' ? 'success' : 'error'}
          title={reviewNotice.reviewStatus === '2'
            ? (language === 'cn' ? '报名审核已通过' : 'Registration Approved')
            : (language === 'cn' ? '报名审核未通过' : 'Registration Not Approved')}
          message={reviewNotice.reviewStatus === '2'
            ? (language === 'cn'
              ? `您报名的课程「${reviewNotice.courseName || ''}」已经审核通过。`
              : `Your registration for “${reviewNotice.courseName || ''}” has been approved.`)
            : (language === 'cn'
              ? `您报名的课程「${reviewNotice.courseName || ''}」未通过审核${reviewNotice.reviewMark ? `：${reviewNotice.reviewMark}` : '。'}`
              : `Your registration for “${reviewNotice.courseName || ''}” was not approved${reviewNotice.reviewMark ? `: ${reviewNotice.reviewMark}` : '.'}`)}
          onClose={closeReviewNotice}
          autoClose={4000}
          actionLabel={language === 'cn' ? '查看详情' : 'View details'}
          onAction={() => {
            const courseId = reviewNotice.courseId;
            closeReviewNotice();
            if (courseId) {
              onNavigate(`${RoutePath.TRAINING_CLASS}/courses/${courseId}/register?view=status` as RoutePath);
            }
          }}
        />
      ) : null}
    </div>
  );
};
