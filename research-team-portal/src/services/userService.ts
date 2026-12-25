import { httpClient } from './httpClient';
import type { UserInfo } from '../types/auth';

export interface UpdateMeRequest {
  email: string;
  phone: string;
  realName?: string;
  avatarUrl?: string;
  country: string;
  countryIso: string;
  city: string;
  postalCode: string;
  organization: string;
  organizationType: string;
  identity: string;
  researchDirection: string;
}

export const userService = {
  updateMe: async (data: UpdateMeRequest): Promise<UserInfo> => {
    return httpClient.put<UserInfo>('/users/me', data);
  },

  me: async (): Promise<UserInfo> => {
    return httpClient.get<UserInfo>('/auth/me');
  },
};
