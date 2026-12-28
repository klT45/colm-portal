import type React from 'react';
import { Edit2, Key, Trash2 } from 'lucide-react';
import type { InternalUser } from '../../services/adminUserService';
import { SearchInput } from '../admin/SearchInput';
import { TableState } from '../admin/TableState';
import type { RoleFilter } from './types';
import type { UserManagementText } from './translations';

interface UserTableSectionProps {
  t: UserManagementText;
  loading: boolean;
  users: InternalUser[];
  filteredUsers: InternalUser[];
  roleFilter: RoleFilter;
  keyword: string;
  setRoleFilter: React.Dispatch<React.SetStateAction<RoleFilter>>;
  setKeyword: React.Dispatch<React.SetStateAction<string>>;
  openEditModal: (user: InternalUser) => void;
  handleViewPassword: (user: InternalUser) => void;
  handleDelete: (user: InternalUser) => void;
  getStatusBadge: (status: number) => React.ReactElement;
  getRoleBadge: (role: string) => React.ReactElement;
  formatDate: (dateStr?: string) => string;
}

export const UserTableSection: React.FC<UserTableSectionProps> = ({
  t,
  loading,
  users,
  filteredUsers,
  roleFilter,
  keyword,
  setRoleFilter,
  setKeyword,
  openEditModal,
  handleViewPassword,
  handleDelete,
  getStatusBadge,
  getRoleBadge,
  formatDate,
}) => {
  return (
      <div className="bg-white border border-slate-200 rounded-none overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value as 'all' | 'admin' | 'internal' | 'user')}
              className="px-3 py-2 border border-slate-300 rounded-none text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">{t.allRoles}</option>
              <option value="admin">{t.admin}</option>
              <option value="internal">{t.internal}</option>
              <option value="user">{t.user}</option>
            </select>
            <span className="text-sm text-slate-500">{t.totalUsers.replace('{count}', String(filteredUsers.length))}</span>
          </div>
          <SearchInput
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder={t.searchPlaceholder}
            wrapperClassName="relative block sm:w-80"
          />
        </div>
        {loading && users.length === 0 ? (
          <TableState>{t.loading}</TableState>
        ) : filteredUsers.length === 0 ? (
          <TableState>{t.noData}</TableState>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium text-slate-700">{t.username}</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-slate-700">{t.email}</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-slate-700">{t.phone}</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-slate-700">{t.realName}</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-slate-700">{t.status}</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-slate-700">{t.roles}</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-slate-700">{t.lastLogin}</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-slate-700">{t.actions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredUsers.map((user) => (
                  <tr key={user.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 text-sm text-slate-900 font-medium">{user.username}</td>
                    <td className="px-4 py-3 text-sm text-slate-600">{user.email}</td>
                    <td className="px-4 py-3 text-sm text-slate-600">
                      {user.phone || <span className="text-slate-400">{t.notBound}</span>}
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-600">{user.realName || '-'}</td>
                    <td className="px-4 py-3">{getStatusBadge(user.status)}</td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1 flex-wrap">
                        {(user.roles || []).map((role) => (
                          <span key={role}>{getRoleBadge(role)}</span>
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-500">{formatDate(user.lastLoginAt)}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => openEditModal(user)}
                          className="p-1 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-none transition-colors"
                          title={t.editUser}
                        >
                          <Edit2 size={16} />
                        </button>
                        <button
                          onClick={() => handleViewPassword(user)}
                          className="p-1 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-none transition-colors"
                          title={t.viewPassword}
                        >
                          <Key size={16} />
                        </button>
                        <button
                          onClick={() => handleDelete(user)}
                          className="p-1 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-none transition-colors"
                          title={t.deleteUser}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
  );
};
