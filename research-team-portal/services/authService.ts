import { httpClient } from './httpClient';

export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  phone?: string;
  country: string;
  countryIso: string;
  city?: string;
  organization: string;
  organizationType: string;
  identity: string;
  researchDirection: string;
  password: string;
  realName?: string;
}

export interface UserInfo {
  id: number;
  username: string;
  email: string;
  realName?: string;
  role: string;
  avatarUrl?: string;
  phone?: string;
  country?: string;
  countryIso?: string;
  city?: string;
  postalCode?: string;
  organization?: string;
  organizationType?: string;
  identity?: string;
  researchDirection?: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  user: UserInfo;
}

/** 发送找回密码验证码的结果 */
export interface ForgotPasswordResponse {
  /** 后端是否已配置邮件服务器。false 表示当前环境未发信，验证码写入后端日志 */
  mailConfigured: boolean;
  /** 验证码有效期（分钟） */
  expiresInMinutes: number;
}

export const authService = {
  login: async (data: LoginRequest): Promise<AuthResponse> => {
    const resp = await httpClient.post<AuthResponse>('/auth/login', data);
    localStorage.setItem('accessToken', resp.accessToken);
    localStorage.setItem('refreshToken', resp.refreshToken);
    localStorage.setItem('user', JSON.stringify(resp.user));
    return resp;
  },

  register: async (data: RegisterRequest): Promise<AuthResponse> => {
    const resp = await httpClient.post<AuthResponse>('/auth/register', data);
    localStorage.setItem('accessToken', resp.accessToken);
    localStorage.setItem('refreshToken', resp.refreshToken);
    localStorage.setItem('user', JSON.stringify(resp.user));
    return resp;
  },

  /**
   * 请求发送找回密码验证码到注册邮箱。
   * 为防邮箱枚举，邮箱未注册时后端同样返回成功。
   */
  forgotPassword: async (email: string): Promise<ForgotPasswordResponse> => {
    return httpClient.post<ForgotPasswordResponse>('/auth/password/forgot', { email });
  },

  /** 用邮箱验证码重置密码 */
  resetPassword: async (email: string, code: string, newPassword: string): Promise<void> => {
    return httpClient.post<void>('/auth/password/reset', { email, code, newPassword });
  },

  logout: () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
  },

  getCurrentUser: (): UserInfo | null => {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  },

  isAuthenticated: (): boolean => {
    return !!localStorage.getItem('accessToken');
  },

  getRole: (): string | null => {
    const user = authService.getCurrentUser();
    return user?.role || null;
  },

  isInternal: (): boolean => {
    const role = authService.getRole();
    return role === 'internal' || role === 'admin';
  },

  isAdmin: (): boolean => {
    return authService.getRole() === 'admin';
  },

  refreshToken: async (): Promise<AuthResponse> => {
    const refreshToken = localStorage.getItem('refreshToken');
    if (!refreshToken) {
      throw new Error('No refresh token');
    }

    const resp = await httpClient.post<AuthResponse>('/auth/refresh', { refreshToken });
    localStorage.setItem('accessToken', resp.accessToken);
    localStorage.setItem('refreshToken', resp.refreshToken);
    localStorage.setItem('user', JSON.stringify(resp.user));
    return resp;
  }
};
