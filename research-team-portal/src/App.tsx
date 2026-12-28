import React, { useEffect, useCallback, Suspense } from 'react';
import { Routes, Route, useLocation, useNavigate } from 'react-router-dom';
import { Layout } from './components/Layout';
import { RouteFallback } from './components/RouteFallback';
import { RoutePath } from './types';
import { LanguageProvider } from './contexts/LanguageContext';
import { SecondaryNavProvider, useSecondaryNav } from './contexts/SecondaryNavContext';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { adminRoutes } from './routes/adminRoutes';
import { PublicRoutes } from './routes/PublicRoutes';
import { useScrollReveal } from './hooks/useScrollReveal';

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

  useScrollReveal(location.pathname === RoutePath.HOME);

  const navigate = useCallback((path: RoutePath) => {
    // 点击主导航时重置次级导航选中状态
    setActiveKey(null);
    navigateRR(path);
  }, [setActiveKey, navigateRR]);

  return (
    <Suspense fallback={<RouteFallback />}>
      <Routes>
        {adminRoutes}
        <Route
          path="/*"
          element={
            <Layout currentPath={currentPath} onNavigate={navigate}>
              <PublicRoutes onNavigate={navigate} />
            </Layout>
          }
        />
      </Routes>
    </Suspense>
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
