// 数据集类型定义
export interface DatasetKeyword {
  id?: number;
  name: string;
}

export interface DatasetVariable {
  id: string;
  name: string;
  description: string;
  unit?: string;
}

export interface DatasetPublicationMeta {
  references: string[];
  doi?: string;
  license?: string;
  publishedAt?: string;
  updatedAt?: string;
}

export interface DatasetFile {
  id: string;
  variableId: string;
  year: number;
  filename: string;
  size: number;
  format: string; // NC格式
  downloadUrl: string;
}

export interface Dataset {
  id: string;
  name: string;
  description: string;
  longDescription?: string;
  version: string;
  accessLevel: 'Public' | 'Restricted';
  imageUrl: string;
  introImageUrl?: string;
  previewImageUrl?: string;
  // 元数据
  meta: {
    startYear: number;
    endYear: number;
    minLat: number;
    maxLat: number;
    minLon: number;
    maxLon: number;
    regions: string[];
  };
  // 详情页扩展字段
  features?: string[];
  resolution?: string;
  format?: string;
  updateFrequency?: string;
  citation?: string;
  downloadUrl?: string;
  visualizationUrl?: string;
  documentationUrl?: string;
  publication?: DatasetPublicationMeta;
  keywords?: DatasetKeyword[];

  // 新增：变量列表
  variables?: DatasetVariable[];
  // 新增：文件列表（按变量和年份组织）
  files?: DatasetFile[];
}

// 数据集筛选参数
export interface DatasetFilterParams {
  keyword?: string;
  years?: number[];
  variables?: string[];
  region?: string;
}
