import type { Dataset, DatasetFile, DatasetVariable } from '../types/dataset';
import { resolveMediaUrl } from './mediaUrl';
import { resolveVisualizationUrl } from './visualizationUrl';

// DTO from API
export interface DatasetDto {
  id: string;
  name: string;
  description: string;
  longDescription?: string;
  accessLevel: string;
  imageUrl: string;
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
  keywords?: string[];
  references?: string;
  doi?: string;
  license?: string;
  publishedAt?: string;
  updatedAt?: string;
}

export interface VariableDto {
  id: number;
  datasetId: string;
  name: string;
  description: string;
  unit?: string;
  year?: number;
  filename?: string;
  size?: number;
  downloadUrl?: string;
}

function parseJsonArray(raw?: string): string[] {
  if (!raw) return [];

  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.map(item => String(item).trim()).filter(Boolean);
    }
  } catch {
    // Fall back to delimiter-based parsing for legacy values.
  }

  return raw
    .split(/[,;]+/)
    .map(item => item.trim())
    .filter(Boolean);
}

// Map API DTO to Dataset
export function mapDtoToDataset(dto: DatasetDto, variables: DatasetVariable[] = [], files: DatasetFile[] = []): Dataset {
  const regions = parseJsonArray(dto.regions);
  const features = parseJsonArray(dto.features);
  const keywords = (dto.keywords ?? []).map(name => ({ name }));

  return {
    id: dto.id,
    name: dto.name,
    description: dto.description || '',
    longDescription: dto.longDescription,
    version: '1.0',
    accessLevel: (dto.accessLevel as 'Public' | 'Restricted') || 'Public',
    imageUrl: resolveMediaUrl(dto.imageUrl) || '',
    introImageUrl: resolveMediaUrl(dto.introImageUrl),
    previewImageUrl: resolveMediaUrl(dto.previewImageUrl),
    meta: {
      startYear: dto.startYear || 2000,
      endYear: dto.endYear || 2023,
      minLat: -90,
      maxLat: 90,
      minLon: -180,
      maxLon: 180,
      regions
    },
    features,
    resolution: dto.resolution,
    format: 'NetCDF',
    citation: dto.citation,
    downloadUrl: dto.downloadUrl,
    visualizationUrl: resolveVisualizationUrl(dto.visualizationUrl),
    documentationUrl: dto.documentationUrl,
    publication: {
      references: parseJsonArray(dto.references),
      doi: dto.doi,
      license: dto.license,
      publishedAt: dto.publishedAt,
      updatedAt: dto.updatedAt
    },
    keywords,
    variables,
    files
  };
}

function mapVariableDtoToVariable(dto: VariableDto): DatasetVariable {
  return {
    id: String(dto.id),
    name: dto.name,
    description: dto.description || '',
    unit: dto.unit
  };
}

// 按变量名去重（保留第一个出现的变量，忽略同名但不同年份的重复）
function deduplicateVariables(variables: DatasetVariable[]): DatasetVariable[] {
  const seen = new Map<string, DatasetVariable>();
  for (const v of variables) {
    if (!seen.has(v.name)) {
      seen.set(v.name, v);
    }
  }
  return Array.from(seen.values());
}

function mapVariableDtoToFile(dto: VariableDto, variableName: string): DatasetFile | null {
  if (!dto.filename || dto.year == null || !dto.downloadUrl) {
    return null;
  }

  return {
    id: `${dto.id}`,
    variableId: variableName, // 使用变量名而非 id，确保与去重后的 variables 匹配
    year: dto.year,
    filename: dto.filename,
    size: dto.size ?? 0,
    format: dto.filename.split('.').pop()?.toUpperCase() || 'NC',
    downloadUrl: dto.downloadUrl
  };
}

export function mapDatasetDetail(datasetDto: DatasetDto, variableDtos: VariableDto[]): Dataset {
  const variables = deduplicateVariables(variableDtos.map(mapVariableDtoToVariable));
  // 建立 id -> name 的映射，用于设置文件的 variableId
  const idToName = new Map<number, string>();
  variableDtos.forEach(dto => {
    if (!idToName.has(dto.id)) {
      idToName.set(dto.id, dto.name);
    }
  });
  const files = variableDtos
    .map(dto => mapVariableDtoToFile(dto, idToName.get(dto.id) || dto.name))
    .filter((file): file is DatasetFile => file !== null);
  return mapDtoToDataset(datasetDto, variables, files);
}
