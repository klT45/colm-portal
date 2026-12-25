import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { authService, RegisterRequest } from '../services/authService';
import type { UserInfo } from '../types/auth';
import { LOGOUT_EVENT, session } from '../services/session';
import { userService } from '../services/userService';

interface AuthContextType {
  user: UserInfo | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (username: string, password: string) => Promise<UserInfo>;
  register: (data: RegisterRequest) => Promise<void>;
  logout: () => void;
  updateUser: (user: UserInfo) => void;
  refreshMe: () => Promise<void>;
  isInternal: () => boolean;
  isAdmin: () => boolean;
  canAccessDetail: () => boolean;
  canDownload: () => boolean;
  canAccessInternalResource: () => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children?: ReactNode }) => {
  const [user, setUser] = useState<UserInfo | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // 初始化时检查本地存储的用户信息
    const storedUser = session.getUser();
    if (storedUser && session.getAccessToken()) {
      setUser(storedUser);
    }
    setIsLoading(false);

    // 监听登出事件
    const handleLogout = () => {
      setUser(null);
    };
    window.addEventListener(LOGOUT_EVENT, handleLogout);
    return () => window.removeEventListener(LOGOUT_EVENT, handleLogout);
  }, []);

  const login = async (username: string, password: string) => {
    const response = await authService.login({ username, password });
    setUser(response.user);
    return response.user;
  };

  const register = async (data: RegisterRequest) => {
    const response = await authService.register(data);
    setUser(response.user);
  };

  const logout = () => {
    session.clear();
    setUser(null);
  };

  const updateUser = (next: UserInfo) => {
    session.saveUser(next);
    setUser(next);
  };

  const refreshMe = async () => {
    const next = await userService.me();
    updateUser(next);
  };

  // 权限检查方法
  const isInternal = () => {
    const role = user?.role || session.getUser()?.role;
    return role === 'internal' || role === 'admin';
  };

  const isAdmin = () => {
    const role = user?.role || session.getUser()?.role;
    return role === 'admin';
  };

  // 是否可以访问详情页（登录用户）
  const canAccessDetail = () => {
    return !!user;
  };

  // 是否可以下载（登录用户）
  const canDownload = () => {
    return !!user;
  };

  // 是否可以访问内部资源（内部人员或管理员）
  const canAccessInternalResource = () => {
    return isInternal();
  };

  return (
    <AuthContext.Provider value={{
      user,
      isAuthenticated: !!user,
      isLoading,
      login,
      register,
      logout,
      updateUser,
      refreshMe,
      isInternal,
      isAdmin,
      canAccessDetail,
      canDownload,
      canAccessInternalResource,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
