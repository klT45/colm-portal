export type ManualItem = string | { title: string; docId: number };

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
