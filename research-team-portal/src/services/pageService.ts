import { httpClient } from './httpClient';

export interface PageLayoutDto {
  pageKey: string;
  draftSchemaJson: string;
  publishedSchemaJson?: string | null;
  published: boolean;
  updatedAt?: string;
}

export const pageService = {
  getPublishedSchema: async (pageKey: string): Promise<string> => {
    return httpClient.get<string>(`/pages/${pageKey}`);
  },

  getAdminLayout: async (pageKey: string): Promise<PageLayoutDto> => {
    return httpClient.get<PageLayoutDto>(`/admin/pages/${pageKey}`);
  },

  saveDraft: async (pageKey: string, schemaJson: string): Promise<PageLayoutDto> => {
    return httpClient.put<PageLayoutDto>(`/admin/pages/${pageKey}/draft`, { schemaJson });
  },

  publish: async (pageKey: string): Promise<PageLayoutDto> => {
    return httpClient.post<PageLayoutDto>(`/admin/pages/${pageKey}/publish`);
  },
};
