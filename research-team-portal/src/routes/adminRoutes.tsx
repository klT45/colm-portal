import { Navigate, Route } from 'react-router-dom';
import { AdminLayout } from '../components/AdminLayout';
import { AdminDashboard } from '../pages/admin/AdminDashboard';
import { AdminUserManagement } from '../pages/admin/AdminUserManagement';
import { AdminRegisteredUsers } from '../pages/admin/AdminRegisteredUsers';
import { AdminPageManagement } from '../pages/admin/AdminPageManagement';
import { AdminDatasetManagement } from '../pages/admin/AdminDatasetManagement';
import { AdminModelManagement } from '../pages/admin/AdminModelManagement';
import { AdminDocManagement } from '../pages/admin/AdminDocManagement';
import { AdminTeamManagement } from '../pages/admin/AdminTeamManagement';
import { AdminTrainingRegistrationManagement } from '../pages/admin/AdminTrainingRegistrationManagement';
import { AdminMeetingNoticeManagement } from '../pages/admin/AdminMeetingNoticeManagement';
import { AdminMailTemplateManagement } from '../pages/admin/AdminMailTemplateManagement';

export const adminRoutes = (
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
