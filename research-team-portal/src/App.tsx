import React, { useEffect, useCallback } from 'react';
import { Routes, Route, useLocation, useNavigate, Navigate } from 'react-router-dom';
import { Layout } from './components/Layout';
import { AdminLayout } from './components/AdminLayout';
import { Home } from './pages/Home';
import { About } from './pages/About';
import { Products } from './pages/Products';
import { Infrastructure } from './pages/Infrastructure';
import { Learning } from './pages/Learning';
import { Publications } from './pages/Publications';
import { TrainingClass } from './pages/training/TrainingClass';
import { TrainingDownloadPage } from './pages/training/TrainingDownloadPage';
import { TrainingRegistrationPage } from './pages/training/TrainingRegistrationPage';
import { TrainingCourseWorkspacePage } from './pages/training/TrainingCourseWorkspacePage';
import { RoutePath } from './types';
import { LanguageProvider } from './contexts/LanguageContext';
import { SecondaryNavProvider, useSecondaryNav } from './contexts/SecondaryNavContext';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { LoginPage } from './pages/LoginPage';
import { Register } from './pages/Register';
import { RequireAuth } from './components/RequireAuth';
import { Dashboard } from './pages/Dashboard';
import { Internal } from './pages/Internal';
import { Profile } from './pages/Profile';
import { Forum } from './pages/Forum';
import { ForgotPassword } from './pages/ForgotPassword';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { AdminUserManagement } from './pages/admin/AdminUserManagement';
import { AdminRegisteredUsers } from './pages/admin/AdminRegisteredUsers';
import { AdminPageManagement } from './pages/admin/AdminPageManagement';
import { AdminDatasetManagement } from './pages/admin/AdminDatasetManagement';
import { AdminModelManagement } from './pages/admin/AdminModelManagement';
import { AdminDocManagement } from './pages/admin/AdminDocManagement';
import { AdminTeamManagement } from './pages/admin/AdminTeamManagement';
import { AdminTrainingRegistrationManagement } from './pages/admin/AdminTrainingRegistrationManagement';
import { AdminMeetingNoticeManagement } from './pages/admin/AdminMeetingNoticeManagement';
import { AdminMailTemplateManagement } from './pages/admin/AdminMailTemplateManagement';
import { Inbox } from './pages/Inbox';
import { DatasetDistribution } from './pages/products/DatasetDistribution';
import { DatasetDetailPage } from './pages/products/DatasetDetailPage';
import { DatasetDownloadPage } from './pages/products/DatasetDownloadPage';
import { ModelDetailPage } from './pages/products/ModelDetailPage';

const setupScrollReveal = () => {
  const root = document.getElementById('app-main');
  if (!root) {
    return () => {};
  }

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const registered = new Set<HTMLElement>();
  let observer: IntersectionObserver | null = null;

  const register = (element: Element | null, index = 0, grouped = false) => {
    if (!(element instanceof HTMLElement) || registered.has(element)) {
      return;
    }

    if (element.closest('[data-scroll-ignore="true"]')) {
      return;
    }

    if (grouped && element.dataset.scrollStage == null) {
      element.dataset.scrollStage = String(Math.min(index, 7));
    }

    element.classList.add('scroll-reveal');
    registered.add(element);

    if (prefersReducedMotion) {
      element.classList.add('is-visible');
      return;
    }

    observer?.observe(element);
  };

  const scan = (scope: ParentNode) => {
    if (scope instanceof Element && scope.matches('section')) {
      register(scope);
    }

    if (scope instanceof Element && scope.matches('[class~="grid"], [class*="space-y-"], [class*="divide-y"]')) {
      Array.from(scope.children).forEach((child, index) => register(child, index, true));
    }

    if ('querySelectorAll' in scope) {
      scope.querySelectorAll('section').forEach((section) => register(section));

      scope.querySelectorAll('[class~="grid"], [class*="space-y-"], [class*="divide-y"]').forEach((group) => {
        Array.from(group.children).forEach((child, index) => register(child, index, true));
      });
    }
  };

  if (!prefersReducedMotion) {
    observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer?.unobserve(entry.target);
          }
        });
      },
      {
        root: null,
        rootMargin: '0px 0px -12% 0px',
        threshold: 0.16,
      }
    );
  }

  scan(root);

  const mutationObserver = new MutationObserver((mutations) => {
    mutations.forEach((mutation) => {
      mutation.addedNodes.forEach((node) => {
        if (node instanceof HTMLElement) {
          scan(node);
        }
      });
    });
  });

  mutationObserver.observe(root, { childList: true, subtree: true });

  return () => {
    mutationObserver.disconnect();
    observer?.disconnect();
    registered.forEach((element) => {
      element.classList.remove('scroll-reveal', 'is-visible');
      delete element.dataset.scrollStage;
    });
  };
};

function AppContent() {
  const { setActiveKey } = useSecondaryNav();
  const { isAdmin } = useAuth();
  const location = useLocation();
  const navigateRR = useNavigate();

  const currentPath = (location.pathname || RoutePath.HOME) as RoutePath;

  // 如果是管理员访问 /internal 路由，重定向到 /admin
  useEffect(() => {
    if (location.pathname === '/internal' && isAdmin()) {
      navigateRR('/admin', { replace: true });
    }
  }, [location.pathname, isAdmin, navigateRR]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  useEffect(() => {
    let cleanup = () => {};
    const rafId = window.requestAnimationFrame(() => {
      if (location.pathname === RoutePath.HOME) {
        cleanup = setupScrollReveal();
      }
    });

    return () => {
      window.cancelAnimationFrame(rafId);
      cleanup();
    };
  }, [location.pathname]);

  const navigate = useCallback((path: RoutePath) => {
    // 点击主导航时重置次级导航选中状态
    setActiveKey(null);
    navigateRR(path);
  }, [setActiveKey, navigateRR]);

  // 管理员专属路由 - 使用 AdminLayout
  const AdminRoutes = (
    <Route path="/admin" element={<AdminLayout />}>
      <Route index element={<AdminDashboard />} />
      <Route path="users" element={<AdminUserManagement />} />
      <Route path="registered-users" element={<AdminRegisteredUsers />} />
      <Route path="pages" element={<AdminPageManagement />} />
      <Route path="team" element={<AdminTeamManagement />} />
      <Route path="meeting-notices" element={<AdminMeetingNoticeManagement />} />
      <Route path="training" element={<Navigate to="/admin/training/courses" replace />} />
      <Route path="training/courses" element={<AdminTrainingRegistrationManagement />} />
      <Route path="training/registrations" element={<AdminTrainingRegistrationManagement />} />
      <Route path="training/submissions" element={<AdminTrainingRegistrationManagement />} />
      <Route path="datasets" element={<AdminDatasetManagement />} />
      <Route path="models" element={<AdminModelManagement />} />
      <Route path="docs" element={<AdminDocManagement />} />
      <Route path="mail-templates" element={<AdminMailTemplateManagement />} />
      <Route path="*" element={<Navigate to="/admin" replace />} />
    </Route>
  );

  return (
    <>
      <Routes>
        {/* Admin Routes */}
        {AdminRoutes}
        
        {/* Public Routes with Main Layout */}
        <Route
          path="/*"
          element={
            <Layout currentPath={currentPath} onNavigate={navigate}>
              <Routes>
                <Route path={RoutePath.HOME} element={<Home onNavigate={navigate} />} />
                <Route path={RoutePath.ABOUT} element={<About />} />
                <Route path={RoutePath.PRODUCTS} element={<Products />} />
                <Route path={RoutePath.DATASETS} element={<DatasetDistribution />} />
                <Route path={`${RoutePath.DATASETS}/:datasetId`} element={<DatasetDetailPage />} />
                <Route path={`${RoutePath.DATASETS}/:datasetId/download`} element={<DatasetDownloadPage />} />
                <Route path="/models/:modelId" element={<ModelDetailPage />} />
                <Route path={RoutePath.INFRASTRUCTURE} element={<Infrastructure />} />
                <Route path={RoutePath.TRAINING_CLASS} element={<TrainingClass />} />
                <Route path={RoutePath.TRAINING_DOWNLOAD} element={<TrainingDownloadPage />} />
                <Route path={`${RoutePath.TRAINING_CLASS}/courses/:courseId`} element={<TrainingClass />} />
                <Route
                  path={`${RoutePath.TRAINING_CLASS}/courses/:courseId/register`}
                  element={
                    <RequireAuth>
                      <TrainingRegistrationPage />
                    </RequireAuth>
                  }
                />
                <Route
                  path={`${RoutePath.TRAINING_CLASS}/courses/:courseId/manage`}
                  element={
                    <RequireAuth>
                      <TrainingCourseWorkspacePage />
                    </RequireAuth>
                  }
                />
                <Route path={RoutePath.LEARNING} element={<Learning />} />
                <Route path={RoutePath.PUBLICATIONS} element={<Publications />} />
                <Route path={RoutePath.LOGIN} element={<LoginPage />} />
                <Route path={RoutePath.FORGOT_PASSWORD} element={<ForgotPassword />} />
                <Route path={RoutePath.REGISTER} element={<Register />} />
                <Route
                  path={RoutePath.DASHBOARD}
                  element={
                    <RequireAuth>
                      <Dashboard />
                    </RequireAuth>
                  }
                />
                <Route
                  path={RoutePath.PROFILE}
                  element={
                    <RequireAuth>
                      <Profile />
                    </RequireAuth>
                  }
                />
                <Route
                  path={RoutePath.MAIL}
                  element={
                    <RequireAuth>
                      <Inbox />
                    </RequireAuth>
                  }
                />
                <Route
                  path={RoutePath.INTERNAL}
                  element={
                    <RequireAuth requireInternal>
                      <Internal />
                    </RequireAuth>
                  }
                />
                <Route
                  path={RoutePath.FORUM}
                  element={
                    <RequireAuth requireInternal>
                      <Forum />
                    </RequireAuth>
                  }
                />
                <Route path="*" element={<Navigate to={RoutePath.HOME} replace />} />
              </Routes>
            </Layout>
          }
        />
      </Routes>
    </>
  );
}

function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <SecondaryNavProvider>
          <AppContent />
        </SecondaryNavProvider>
      </AuthProvider>
    </LanguageProvider>
  );
}

export default App;
