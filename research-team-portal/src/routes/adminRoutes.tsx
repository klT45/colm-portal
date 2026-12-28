import { lazy, Suspense } from 'react';
import { Navigate, Route } from 'react-router-dom';
import { AdminLayout } from '../components/AdminLayout';
import { RouteFallback } from '../components/RouteFallback';

const AdminResearchManagement = lazy(() =>
  import('../pages/admin/AdminResearchManagement').then((m) => ({ default: m.AdminResearchManagement }))
);
const AdminDashboard = lazy(() =>
  import('../pages/admin/AdminDashboard').then((m) => ({ default: m.AdminDashboard }))
);
const AdminUserManagement = lazy(() =>
  import('../pages/admin/AdminUserManagement').then((m) => ({ default: m.AdminUserManagement }))
);
const AdminRegisteredUsers = lazy(() =>
  import('../pages/admin/AdminRegisteredUsers').then((m) => ({ default: m.AdminRegisteredUsers }))
);
const AdminPageManagement = lazy(() =>
  import('../pages/admin/AdminPageManagement').then((m) => ({ default: m.AdminPageManagement }))
);
const AdminDatasetManagement = lazy(() =>
  import('../pages/admin/AdminDatasetManagement').then((m) => ({ default: m.AdminDatasetManagement }))
);
const AdminModelManagement = lazy(() =>
  import('../pages/admin/AdminModelManagement').then((m) => ({ default: m.AdminModelManagement }))
);
const AdminDocManagement = lazy(() =>
  import('../pages/admin/AdminDocManagement').then((m) => ({ default: m.AdminDocManagement }))
);
const AdminTeamManagement = lazy(() =>
  import('../pages/admin/AdminTeamManagement').then((m) => ({ default: m.AdminTeamManagement }))
);
const AdminTrainingRegistrationManagement = lazy(() =>
  import('../pages/admin/AdminTrainingRegistrationManagement').then((m) => ({
    default: m.AdminTrainingRegistrationManagement,
  }))
);
const AdminMeetingNoticeManagement = lazy(() =>
  import('../pages/admin/AdminMeetingNoticeManagement').then((m) => ({
    default: m.AdminMeetingNoticeManagement,
  }))
);
const AdminMailTemplateManagement = lazy(() =>
  import('../pages/admin/AdminMailTemplateManagement').then((m) => ({
    default: m.AdminMailTemplateManagement,
  }))
);

export const adminRoutes = (
  <Route
    path="/admin"
    element={
      <Suspense fallback={<RouteFallback />}>
        <AdminLayout />
      </Suspense>
    }
  >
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
    <Route path="research" element={<AdminResearchManagement />} />
    <Route path="docs" element={<AdminDocManagement />} />
    <Route path="mail-templates" element={<AdminMailTemplateManagement />} />
    <Route path="*" element={<Navigate to="/admin" replace />} />
  </Route>
);
