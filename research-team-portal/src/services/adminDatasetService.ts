import { httpClient } from './httpClient';

export interface DatasetDto {
  id: string;
  name: string;
  description?: string;
  longDescription?: string;
  accessLevel?: string;
  imageUrl?: string;
  introImageUrl?: string;
  previewImageUrl?: string;
  resolution?: string;
  citation?: string;
  downloadUrl?: string;
  visualizationUrl?: string;
  documentationUrl?: string;
  startYear?: number;
  endYear?: number;
  regions?: string;
  features?: string;
  keywords: string[];
}

export interface CreateDatasetRequest {
  id: string;
  name: string;
  description?: string;
  longDescription?: string;
  accessLevel?: string;
  imageUrl?: string;
  introImageUrl?: string;
  previewImageUrl?: string;
  resolution?: string;
  citation?: string;
  downloadUrl?: string;
  visualizationUrl?: string;
  documentationUrl?: string;
  startYear?: number;
  endYear?: number;
  regions?: string;
  features?: string;
}

export interface UpdateDatasetRequest {
  description?: string;
  longDescription?: string;
  accessLevel?: string;
  imageUrl?: string;
  introImageUrl?: string;
  previewImageUrl?: string;
  downloadUrl?: string;
  documentationUrl?: string;
}

export interface VariableDto {
  id: number;
  datasetId: string;
  name: string;
  description?: string;
  unit?: string;
  year: number;
  filename: string;
  size?: number;
  downloadUrl?: string;
}

export type VariableDraft = Omit<VariableDto, 'id'> & { id?: number };

export interface UpdateVariableRequest {
  name?: string;
  description?: string;
  unit?: string;
  filename?: string;
  size?: number;
  downloadUrl?: string;
}

export interface KeywordDto {
  id: number;
  name: string;
}

export const adminDatasetService = {
  // ========== Dataset CRUD ==========

  getAllDatasets: async (): Promise<DatasetDto[]> => {
    return httpClient.get<DatasetDto[]>('/admin/datasets');
  },

  getDataset: async (id: string): Promise<DatasetDto> => {
    return httpClient.get<DatasetDto>(`/admin/datasets/${id}`);
  },

  createDataset: async (data: CreateDatasetRequest): Promise<DatasetDto> => {
    return httpClient.post<DatasetDto>('/admin/datasets', data);
  },

  updateDataset: async (id: string, data: any): Promise<DatasetDto> => {
    return httpClient.put<DatasetDto>(`/admin/datasets/${id}`, data);
  },

  patchDataset: async (id: string, data: UpdateDatasetRequest): Promise<DatasetDto> => {
    return httpClient.patch<DatasetDto>(`/admin/datasets/${id}`, data);
  },

  deleteDataset: async (id: string): Promise<void> => {
    return httpClient.delete(`/admin/datasets/${encodeURIComponent(id)}`);
  },

  // ========== Keyword CRUD ==========

  getAllKeywords: async (): Promise<KeywordDto[]> => {
    return httpClient.get<KeywordDto[]>('/admin/datasets/keywords');
  },

  createKeyword: async (name: string): Promise<KeywordDto> => {
    return httpClient.post<KeywordDto>('/admin/datasets/keywords', { name });
  },

  deleteKeyword: async (id: number): Promise<void> => {
    return httpClient.delete(`/admin/datasets/keywords/${id}`);
  },

  // ========== Dataset-Keyword Relations ==========

  addKeywordToDataset: async (datasetId: string, keywordId: number): Promise<void> => {
    return httpClient.post(`/admin/datasets/${datasetId}/keywords/${keywordId}`, {});
  },

  removeKeywordFromDataset: async (datasetId: string, keywordId: number): Promise<void> => {
    return httpClient.delete(`/admin/datasets/${datasetId}/keywords/${keywordId}`);
  },

  getKeywordsForDataset: async (datasetId: string): Promise<KeywordDto[]> => {
    return httpClient.get<KeywordDto[]>(`/admin/datasets/${datasetId}/keywords`);
  },

  // ========== Variable CRUD ==========

  getVariablesForDataset: async (datasetId: string): Promise<VariableDto[]> => {
    return httpClient.get<VariableDto[]>(`/admin/datasets/${encodeURIComponent(datasetId)}/variables`);
  },

  createVariable: (data: Omit<VariableDto, 'id'>): Promise<VariableDto> =>
    httpClient.post<VariableDto>('/admin/datasets/variables', data),

  updateVariable: async (id: number, data: Omit<VariableDto, 'id'>): Promise<VariableDto> => {
    return httpClient.put<VariableDto>(`/admin/datasets/variables/${id}`, data);
  },

  patchVariable: async (id: number, data: UpdateVariableRequest): Promise<VariableDto> => {
    return httpClient.patch<VariableDto>(`/admin/datasets/variables/${id}`, data);
  },

  deleteVariable: async (id: number): Promise<void> => {
    return httpClient.delete(`/admin/datasets/variables/${id}`);
  },

  // ========== Filters ==========

  getDatasetsByKeyword: async (keywordName: string): Promise<DatasetDto[]> => {
    return httpClient.get<DatasetDto[]>(`/admin/datasets/filter/keyword/${encodeURIComponent(keywordName)}`);
  },

  getDatasetsByRegion: async (regionName: string): Promise<DatasetDto[]> => {
    return httpClient.get<DatasetDto[]>(`/admin/datasets/filter/region/${encodeURIComponent(regionName)}`);
  },

  getYearsForDataset: async (datasetId: string): Promise<number[]> => {
    return httpClient.get<number[]>(`/admin/datasets/${datasetId}/years`);
  },

  getVariableNamesForDataset: async (datasetId: string): Promise<string[]> => {
    return httpClient.get<string[]>(`/admin/datasets/${datasetId}/variable-names`);
  },
};
