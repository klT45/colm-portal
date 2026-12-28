import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { RoutePath } from '../types';
import { Home } from '../pages/Home';
import { LoginPage } from '../pages/LoginPage';
import { RequireAuth } from '../components/RequireAuth';
import { RouteFallback } from '../components/RouteFallback';

const About = lazy(() => import('../pages/About').then((m) => ({ default: m.About })));
const Products = lazy(() => import('../pages/Products').then((m) => ({ default: m.Products })));
const Infrastructure = lazy(() =>
  import('../pages/Infrastructure').then((m) => ({ default: m.Infrastructure }))
);
const Learning = lazy(() => import('../pages/Learning').then((m) => ({ default: m.Learning })));
const Publications = lazy(() =>
  import('../pages/Publications').then((m) => ({ default: m.Publications }))
);
const TrainingClass = lazy(() =>
  import('../pages/training/TrainingClass').then((m) => ({ default: m.TrainingClass }))
);
const TrainingDownloadPage = lazy(() =>
  import('../pages/training/TrainingDownloadPage').then((m) => ({ default: m.TrainingDownloadPage }))
);
const TrainingRegistrationPage = lazy(() =>
  import('../pages/training/TrainingRegistrationPage').then((m) => ({
    default: m.TrainingRegistrationPage,
  }))
);
const TrainingCourseWorkspacePage = lazy(() =>
  import('../pages/training/TrainingCourseWorkspacePage').then((m) => ({
    default: m.TrainingCourseWorkspacePage,
  }))
);
const Register = lazy(() => import('../pages/Register').then((m) => ({ default: m.Register })));
const ForgotPassword = lazy(() =>
  import('../pages/ForgotPassword').then((m) => ({ default: m.ForgotPassword }))
);
const Dashboard = lazy(() => import('../pages/Dashboard').then((m) => ({ default: m.Dashboard })));
const Internal = lazy(() => import('../pages/Internal').then((m) => ({ default: m.Internal })));
const Profile = lazy(() => import('../pages/Profile').then((m) => ({ default: m.Profile })));
const Forum = lazy(() => import('../pages/Forum').then((m) => ({ default: m.Forum })));
const Inbox = lazy(() => import('../pages/Inbox').then((m) => ({ default: m.Inbox })));
const DatasetDistribution = lazy(() =>
  import('../pages/products/DatasetDistribution').then((m) => ({ default: m.DatasetDistribution }))
);
const DatasetDetailPage = lazy(() =>
  import('../pages/products/DatasetDetailPage').then((m) => ({ default: m.DatasetDetailPage }))
);
const DatasetDownloadPage = lazy(() =>
  import('../pages/products/DatasetDownloadPage').then((m) => ({ default: m.DatasetDownloadPage }))
);
const ModelDetailPage = lazy(() =>
  import('../pages/products/ModelDetailPage').then((m) => ({ default: m.ModelDetailPage }))
);

export function PublicRoutes({ onNavigate }: { onNavigate: (path: RoutePath) => void }) {
  return (
    <Suspense fallback={<RouteFallback />}>
      <Routes>
        <Route path={RoutePath.HOME} element={<Home onNavigate={onNavigate} />} />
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
    </Suspense>
  );
}
