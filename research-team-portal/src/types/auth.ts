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
