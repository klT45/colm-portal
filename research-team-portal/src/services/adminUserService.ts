import { httpClient } from './httpClient';

export interface CreateInternalUserRequest {
  username: string;
  email: string;
  /** 手机号可选 */
  phone?: string;
  /** 真实姓名必填 */
  realName: string;
  password?: string;
  country?: string;
  countryIso?: string;
  city?: string;
  postalCode?: string;
  organization?: string;
  organizationType?: string;
  identity?: string;
  researchDirection?: string;
}

export interface CreateInternalUserResponse {
  id: number;
  username: string;
  email: string;
  phone?: string | null;
  generatedPassword?: string | null;
}

/** 批量添加内部用户：单行入参 */
export interface BulkCreateInternalUserItem {
  rowNumber?: number;
  realName: string;
  email: string;
  username?: string;
  phone?: string;
  /** 默认密码（姓名拼音 + 123），由前端生成以便导入前预览 */
  password?: string;
}

export interface BulkCreateInternalUserSuccess {
  rowNumber?: number;
  id: number;
  username: string;
  email: string;
  realName?: string;
  password?: string;
}

export interface BulkCreateInternalUserFailure {
  rowNumber?: number;
  realName?: string;
  email?: string;
  reason: string;
}

export interface BulkCreateInternalUserResponse {
  totalCount: number;
  successCount: number;
  failureCount: number;
  succeeded: BulkCreateInternalUserSuccess[];
  failed: BulkCreateInternalUserFailure[];
}

export interface InternalUser {
  id: number;
  username: string;
  email: string;
  /** 手机号可选，未绑定时为 null */
  phone?: string | null;
  realName?: string;
  avatarUrl?: string;
  status: number;
  roles: string[];
  lastLoginAt?: string;
  createdAt?: string;
}

export interface UpdateInternalUserRequest {
  username?: string;
  email?: string;
  phone?: string;
  realName?: string;
  password?: string;
  status?: number;
  roles?: string[];
}

/** 公开注册用户：账号字段 + 注册时填写的个人资料 */
export interface RegisteredUser {
  id: number;
  username: string;
  email: string;
  phone?: string | null;
  realName?: string | null;
  status: number;
  roles: string[];
  createdAt?: string;
  lastLoginAt?: string | null;
  country?: string | null;
  countryIso?: string | null;
  city?: string | null;
  organization?: string | null;
  organizationType?: string | null;
  identityCode?: string | null;
  researchDirection?: string | null;
  profileUpdatedAt?: string | null;
}

export const adminUserService = {
  createInternalUser: async (data: CreateInternalUserRequest): Promise<CreateInternalUserResponse> => {
    return httpClient.post<CreateInternalUserResponse>('/admin/users/internal', data);
  },

  /** 批量添加内部用户。逐行独立处理，返回每行成功/失败明细。 */
  bulkCreateInternalUsers: async (
    items: BulkCreateInternalUserItem[]
  ): Promise<BulkCreateInternalUserResponse> => {
    return httpClient.post<BulkCreateInternalUserResponse>('/admin/users/internal/bulk', { items });
  },

  listInternalUsers: async (): Promise<InternalUser[]> => {
    return httpClient.get<InternalUser[]>('/admin/users/internal');
  },

  /** 公开注册用户列表（含国家、地区、身份等注册资料） */
  listRegisteredUsers: async (): Promise<RegisteredUser[]> => {
    return httpClient.get<RegisteredUser[]>('/admin/users/registered');
  },

  setRegisteredEnabled: (id: number, enabled: boolean): Promise<void> =>
    httpClient.put(`/admin/users/registered/${id}/enabled?enabled=${enabled}`),

  deleteRegisteredUser: (id: number): Promise<void> =>
    httpClient.delete(`/admin/users/registered/${id}`),

  getInternalUser: async (id: number): Promise<InternalUser> => {
    return httpClient.get<InternalUser>(`/admin/users/internal/${id}`);
  },

  updateInternalUser: async (id: number, data: UpdateInternalUserRequest): Promise<InternalUser> => {
    return httpClient.put<InternalUser>(`/admin/users/internal/${id}`, data);
  },

  deleteInternalUser: async (id: number): Promise<void> => {
    return httpClient.delete(`/admin/users/internal/${id}`);
  },

  viewUserPassword: async (id: number): Promise<string> => {
    return httpClient.get<string>(`/admin/users/internal/${id}/password`);
  },
};
