import type { AuthResponse, UserInfo } from '../types/auth';

export const LOGOUT_EVENT = 'auth:logout';

function saveUser(user: UserInfo) {
  localStorage.setItem('user', JSON.stringify(user));
}

function clear() {
  localStorage.removeItem('accessToken');
  localStorage.removeItem('refreshToken');
  localStorage.removeItem('user');
}

export const session = {
  getAccessToken: () => localStorage.getItem('accessToken'),
  getRefreshToken: () => localStorage.getItem('refreshToken'),
  getUser(): UserInfo | null {
    const stored = localStorage.getItem('user');
    return stored ? JSON.parse(stored) : null;
  },
  save({ accessToken, refreshToken, user }: AuthResponse) {
    localStorage.setItem('accessToken', accessToken);
    localStorage.setItem('refreshToken', refreshToken);
    saveUser(user);
  },
  saveUser,
  clear,
  expire() {
    clear();
    window.dispatchEvent(new CustomEvent(LOGOUT_EVENT));
  },
};
