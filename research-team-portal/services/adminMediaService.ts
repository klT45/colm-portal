import { httpClient } from './httpClient';

export interface UploadedMedia {
  url: string;
  relativePath: string;
  filename: string;
  size?: number;
  extension?: string;
}

export const adminMediaService = {
  uploadPageImage: async (file: File, pageKey: string): Promise<UploadedMedia> => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('pageKey', pageKey);
    return httpClient.postForm<UploadedMedia>('/admin/media/images', formData);
  },

  uploadFile: async (file: File, scope: string): Promise<UploadedMedia> => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('scope', scope);
    return httpClient.postForm<UploadedMedia>('/admin/media/files', formData);
  },
};
