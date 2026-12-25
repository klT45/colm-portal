import { Navigate, Route, Routes } from 'react-router-dom';
import { RoutePath } from '../types';
import { Home } from '../pages/Home';
import { About } from '../pages/About';
import { Products } from '../pages/Products';
import { Infrastructure } from '../pages/Infrastructure';
import { Learning } from '../pages/Learning';
import { Publications } from '../pages/Publications';
import { TrainingClass } from '../pages/training/TrainingClass';
import { TrainingDownloadPage } from '../pages/training/TrainingDownloadPage';
import { TrainingRegistrationPage } from '../pages/training/TrainingRegistrationPage';
import { TrainingCourseWorkspacePage } from '../pages/training/TrainingCourseWorkspacePage';
import { LoginPage } from '../pages/LoginPage';
import { Register } from '../pages/Register';
import { RequireAuth } from '../components/RequireAuth';
import { Dashboard } from '../pages/Dashboard';
import { Internal } from '../pages/Internal';
import { Profile } from '../pages/Profile';
import { Forum } from '../pages/Forum';
import { ForgotPassword } from '../pages/ForgotPassword';
import { Inbox } from '../pages/Inbox';
import { DatasetDistribution } from '../pages/products/DatasetDistribution';
import { DatasetDetailPage } from '../pages/products/DatasetDetailPage';
import { DatasetDownloadPage } from '../pages/products/DatasetDownloadPage';
import { ModelDetailPage } from '../pages/products/ModelDetailPage';

export function PublicRoutes({ onNavigate }: { onNavigate: (path: RoutePath) => void }) {
  return (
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
  );
}
