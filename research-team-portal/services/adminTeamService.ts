import { httpClient } from './httpClient';

export interface AdminTeamMemberDto {
  id: number;
  memberCode: string;
  nameCn?: string;
  nameEn: string;
  roleCn?: string;
  roleEn: string;
  bioCn?: string;
  bioEn: string;
  avatarUrl: string;
  profileUrl?: string;
  sortOrder: number;
}

export interface CreateTeamMemberRequest {
  memberCode: string;
  nameCn?: string;
  nameEn: string;
  roleCn?: string;
  roleEn: string;
  bioCn?: string;
  bioEn: string;
  avatarUrl: string;
  profileUrl?: string;
  sortOrder?: number;
}

export interface UpdateTeamMemberRequest {
  memberCode?: string;
  nameCn?: string;
  nameEn?: string;
  roleCn?: string;
  roleEn?: string;
  bioCn?: string;
  bioEn?: string;
  avatarUrl?: string;
  profileUrl?: string;
  sortOrder?: number;
}

export const adminTeamService = {
  getAllMembers: async (): Promise<AdminTeamMemberDto[]> => {
    return httpClient.get<AdminTeamMemberDto[]>('/admin/team');
  },

  getMember: async (id: number): Promise<AdminTeamMemberDto> => {
    return httpClient.get<AdminTeamMemberDto>(`/admin/team/${id}`);
  },

  createMember: async (data: CreateTeamMemberRequest): Promise<AdminTeamMemberDto> => {
    return httpClient.post<AdminTeamMemberDto>('/admin/team', data);
  },

  updateMember: async (id: number, data: UpdateTeamMemberRequest): Promise<AdminTeamMemberDto> => {
    return httpClient.put<AdminTeamMemberDto>(`/admin/team/${id}`, data);
  },

  deleteMember: async (id: number): Promise<void> => {
    return httpClient.delete(`/admin/team/${id}`);
  },
};
