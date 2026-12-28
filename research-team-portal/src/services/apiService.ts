import type { DocDto, DocTypeDto, SoftwareDto } from '../types/documents';
import { httpClient } from './httpClient';
import { TeamMember, ResearchProject, Publication } from '../types';
import { ModelItem } from '../types/models';
import { requireArray } from './mockMode';
export const apiService = {
  // Team Members
  getTeam: async (lang: 'en' | 'cn'): Promise<TeamMember[]> => {
    const result = await httpClient.get<TeamMember[]>('/team', { lang });
    if (!Array.isArray(result)) {
      throw new Error('Team API returned invalid data.');
    }
    return result;
  },

  // Team Member Detail (requires auth)
  getTeamMemberDetail: async (id: string, lang: 'en' | 'cn'): Promise<TeamMember | null> => {
    const result = await httpClient.get<TeamMember>(`/team/${id}/detail`, { lang });
    return result?.id ? result : null;
  },

  // Software
  getSoftware: async (): Promise<SoftwareDto[]> =>
    requireArray<SoftwareDto>(await httpClient.get('/software'), 'Software API'),

  getDocTypes: async (): Promise<DocTypeDto[]> =>
    requireArray<DocTypeDto>(await httpClient.get('/docs/types'), 'Document types API'),

  getDocs: async (): Promise<DocDto[]> =>
    requireArray<DocDto>(await httpClient.get('/docs'), 'Documents API'),

  downloadDoc: async (id: number): Promise<{ blob: Blob; filename: string }> =>
    httpClient.download(`/docs/download/${id}`),

  // Research Projects
  getResearchProjects: async (): Promise<ResearchProject[]> => {
    try {
      return await httpClient.get<ResearchProject[]>('/research-projects');
    } catch (error) {
      console.warn('Failed to fetch research projects:', error);
      return [];
    }
  },

  // Publications
  getPublications: async (): Promise<Publication[]> => {
    try {
      return await httpClient.get<Publication[]>('/publications');
    } catch (error) {
      console.warn('Failed to fetch publications:', error);
      return [];
    }
  },

  getPublicationsByType: async (type: string): Promise<Publication[]> => {
    try {
      return await httpClient.get<Publication[]>(`/publications/type/${encodeURIComponent(type)}`);
    } catch (error) {
      console.warn('Failed to fetch publications by type:', error);
      return [];
    }
  },

  // Models
  getModels: async (): Promise<ModelItem[]> => {
    try {
      return await httpClient.get<ModelItem[]>('/models');
    } catch (error) {
      console.warn('Failed to fetch models:', error);
      return [];
    }
  }
};
