import type { Publication, ResearchProject } from '../types';
import { httpClient } from './httpClient';

const publications = '/admin/publications';
const projects = '/admin/research-projects';

export const adminResearchService = {
  publications: () => httpClient.get<Publication[]>(publications),
  projects: () => httpClient.get<ResearchProject[]>(projects),

  savePublication: (data: Omit<Publication, 'id'>, id?: number) => id === undefined
    ? httpClient.post<Publication>(publications, data)
    : httpClient.put<Publication>(`${publications}/${id}`, data),

  saveProject: (data: Omit<ResearchProject, 'id'>, id?: number) => {
    const payload = { ...data, endYear: data.endYear ?? null };
    return id === undefined
      ? httpClient.post<ResearchProject>(projects, payload)
      : httpClient.put<ResearchProject>(`${projects}/${id}`, payload);
  },

  deletePublication: (id: number) => httpClient.delete<void>(`${publications}/${id}`),
  deleteProject: (id: number) => httpClient.delete<void>(`${projects}/${id}`),
};
