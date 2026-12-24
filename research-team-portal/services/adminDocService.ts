import { httpClient } from './httpClient';

export interface DocTypeDto {
  id: number;
  typeName: string;
}

export interface DocDto {
  id: number;
  docName: string;
  downloadUrl: string;
  fileType: string;
  typeId: number;
  typeName?: string;
  updateTime?: string;
  isDeleted?: boolean;
  createTime?: string;
}

export interface CreateDocRequest {
  docName: string;
  downloadUrl: string;
  fileType: string;
  typeId: number;
}

export interface UpdateDocRequest {
  docName?: string;
  downloadUrl?: string;
  fileType?: string;
  typeId?: number;
}

export interface SoftwareDto {
  id: number;
  softwareName: string;
  downloadUrl: string;
  description?: string;
  createTime?: string;
  updateTime?: string;
}

export interface CreateSoftwareRequest {
  softwareName: string;
  downloadUrl: string;
  description?: string;
}

export interface UpdateSoftwareRequest {
  softwareName?: string;
  downloadUrl?: string;
  description?: string;
}

export const adminDocService = {
  // ========== DocType CRUD ==========

  getAllDocTypes: async (): Promise<DocTypeDto[]> => {
    return httpClient.get<DocTypeDto[]>('/admin/docs/types');
  },

  createDocType: async (typeName: string): Promise<DocTypeDto> => {
    return httpClient.post<DocTypeDto>('/admin/docs/types', { typeName });
  },

  deleteDocType: async (id: number): Promise<void> => {
    return httpClient.delete(`/admin/docs/types/${id}`);
  },

  // ========== Doc CRUD ==========

  getAllDocs: async (): Promise<DocDto[]> => {
    return httpClient.get<DocDto[]>('/admin/docs');
  },

  getDocById: async (id: number): Promise<DocDto> => {
    return httpClient.get<DocDto>(`/admin/docs/${id}`);
  },

  createDoc: async (data: CreateDocRequest): Promise<DocDto> => {
    return httpClient.post<DocDto>('/admin/docs', data);
  },

  updateDoc: async (id: number, data: UpdateDocRequest): Promise<DocDto> => {
    return httpClient.put<DocDto>(`/admin/docs/${id}`, data);
  },

  deleteDoc: async (id: number): Promise<void> => {
    return httpClient.delete(`/admin/docs/${id}`);
  },

  // ========== Software CRUD ==========

  getAllSoftware: async (): Promise<SoftwareDto[]> => {
    return httpClient.get<SoftwareDto[]>('/admin/docs/software');
  },

  getSoftwareById: async (id: number): Promise<SoftwareDto> => {
    return httpClient.get<SoftwareDto>(`/admin/docs/software/${id}`);
  },

  createSoftware: async (data: CreateSoftwareRequest): Promise<SoftwareDto> => {
    return httpClient.post<SoftwareDto>('/admin/docs/software', data);
  },

  updateSoftware: async (id: number, data: UpdateSoftwareRequest): Promise<SoftwareDto> => {
    return httpClient.put<SoftwareDto>(`/admin/docs/software/${id}`, data);
  },

  deleteSoftware: async (id: number): Promise<void> => {
    return httpClient.delete(`/admin/docs/software/${id}`);
  },
};
