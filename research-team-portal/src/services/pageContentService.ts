import { httpClient } from './httpClient';

export interface PageContentDto {
  pageKey: string;
  draftContentJson: string;
  publishedContentJson?: string | null;
  published: boolean;
  updatedAt?: string;
}

export const pageContentService = {
  getPublishedContent: async (pageKey: string): Promise<string> => {
    return httpClient.get<string>(`/page-contents/${pageKey}`);
  },

  getAdminContent: async (pageKey: string): Promise<PageContentDto> => {
    return httpClient.get<PageContentDto>(`/admin/page-contents/${pageKey}`);
  },

  saveDraft: async (pageKey: string, contentJson: string): Promise<PageContentDto> => {
    return httpClient.put<PageContentDto>(`/admin/page-contents/${pageKey}/draft`, { contentJson });
  },

  publish: async (pageKey: string): Promise<PageContentDto> => {
    return httpClient.post<PageContentDto>(`/admin/page-contents/${pageKey}/publish`);
  },
};
