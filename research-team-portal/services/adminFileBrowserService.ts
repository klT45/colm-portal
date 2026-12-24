import { httpClient } from './httpClient';

export interface FileBrowserRoot {
  name: string;
  exists: boolean;
}

export interface FileBrowserEntry {
  name: string;
  relativePath: string;
  downloadUrl: string;
  isDirectory: boolean;
  size: number | null;
  lastModified: number;
}

export interface FileBrowserResult {
  root: string;
  path: string;
  displayPath: string;
  entries: FileBrowserEntry[];
}

export const adminFileBrowserService = {
  async listRoots(): Promise<FileBrowserRoot[]> {
    return httpClient.get<FileBrowserRoot[]>('/admin/files/roots');
  },

  async browse(root: string, path = ''): Promise<FileBrowserResult> {
    const query = `root=${encodeURIComponent(root)}${path ? `&path=${encodeURIComponent(path)}` : ''}`;
    return httpClient.get<FileBrowserResult>(`/admin/files/browse?${query}`);
  },
};
