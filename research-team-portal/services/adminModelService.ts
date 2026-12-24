import { httpClient } from './httpClient';

export interface ModelDto {
  id: number;
  name: string;
  fullName: string | null;
  description: string | null;
  version: string | null;
  coverImageUrl: string | null;
  createTime: string;
  updateTime: string;
  files: ModelFileDto[];
}

export interface ModelFileDto {
  id: number;
  fileName: string;
  fileType: 'DOCUMENT' | 'SOURCE_CODE' | 'DATA';
  fileUrl: string;
  description: string | null;
  accessLevel: 'PUBLIC' | 'RESTRICTED';
  sortOrder: number | null;
  parentId: number | null;
  isDirectory: boolean;
  children?: ModelFileDto[];
}

export interface CreateModelRequest {
  name: string;
  fullName?: string;
  description?: string;
  version?: string;
  coverImageUrl?: string;
}

export interface UpdateModelRequest {
  name?: string;
  fullName?: string;
  description?: string;
  version?: string;
  coverImageUrl?: string;
}

export interface CreateModelFileRequest {
  fileName: string;
  fileType: 'DOCUMENT' | 'SOURCE_CODE' | 'DATA';
  fileUrl?: string;
  description?: string;
  accessLevel?: 'PUBLIC' | 'RESTRICTED';
  sortOrder?: number;
  parentId?: number;
  isDirectory?: boolean;
}

export interface UpdateModelFileRequest {
  fileName?: string;
  fileType?: 'DOCUMENT' | 'SOURCE_CODE' | 'DATA';
  fileUrl?: string;
  description?: string;
  accessLevel?: 'PUBLIC' | 'RESTRICTED';
  sortOrder?: number;
  parentId?: number;
  isDirectory?: boolean;
}

export const adminModelService = {
  // Model CRUD
  async listModels(): Promise<ModelDto[]> {
    return httpClient.get<ModelDto[]>('/admin/models');
  },

  async getModel(id: number): Promise<ModelDto> {
    return httpClient.get<ModelDto>(`/admin/models/${id}`);
  },

  async createModel(data: CreateModelRequest): Promise<ModelDto> {
    return httpClient.post<ModelDto>('/admin/models', data);
  },

  async updateModel(id: number, data: UpdateModelRequest): Promise<ModelDto> {
    return httpClient.put<ModelDto>(`/admin/models/${id}`, data);
  },

  async deleteModel(id: number): Promise<void> {
    return httpClient.delete(`/admin/models/${id}`);
  },

  // Model File CRUD
  async listModelFiles(modelId: number, parentId?: number): Promise<ModelFileDto[]> {
    const query = parentId !== undefined ? `?parentId=${parentId}` : '';
    return httpClient.get<ModelFileDto[]>(`/admin/models/${modelId}/files${query}`);
  },

  async createModelFile(modelId: number, data: CreateModelFileRequest): Promise<ModelFileDto> {
    return httpClient.post<ModelFileDto>(`/admin/models/${modelId}/files`, data);
  },

  async updateModelFile(modelId: number, fileId: number, data: UpdateModelFileRequest): Promise<ModelFileDto> {
    return httpClient.put<ModelFileDto>(`/admin/models/${modelId}/files/${fileId}`, data);
  },

  async deleteModelFile(modelId: number, fileId: number): Promise<void> {
    return httpClient.delete(`/admin/models/${modelId}/files/${fileId}`);
  },
};
