import { Dataset, DatasetFilterParams, DatasetFile, DatasetVariable } from '../types/dataset';
import { httpClient } from './httpClient';
import { shouldUseRealApi } from './runtimeDataSource';
import { resolveMediaUrl } from './mediaUrl';
import { resolveVisualizationUrl } from './visualizationUrl';

// DTO from API
interface DatasetDto {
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

interface VariableDto {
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
function mapDtoToDataset(dto: DatasetDto, variables: DatasetVariable[] = [], files: DatasetFile[] = []): Dataset {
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

// Mock data for development
const MOCK_DATASETS: Dataset[] = [
  {
    id: 'ds-landbench-001',
    name: 'LANDBENCH Soil Moisture Dataset',
    description: 'High-resolution soil moisture data from LANDBENCH project - volumetric soil water layer',
    longDescription: `The LANDBENCH Soil Moisture Dataset provides high-quality volumetric soil water layer observations derived from the LANDBENCH project. This dataset is specifically designed for land surface model benchmarking and validation studies.`,
    version: '1.0',
    accessLevel: 'Public',
    imageUrl: '/images/datasets/soil-moisture.jpg',
    introImageUrl: '/swvl1_in_1_volumetric_soil_water_layer_1.png',
    meta: {
      startYear: 2020,
      endYear: 2020,
      minLat: -90,
      maxLat: 90,
      minLon: -180,
      maxLon: 180,
      regions: ['Global']
    },
    features: [
      'Global coverage at 0.4° resolution',
      'Daily temporal resolution',
      'NetCDF format (.nc)',
      'Quality controlled and validated'
    ],
    resolution: '0.4°',
    format: 'NetCDF4',
    updateFrequency: 'Static (Sample)',
    citation: 'LANDBENCH Project (2024). LANDBENCH Soil Moisture Dataset v1.0',
    publication: {
      references: [
        'LANDBENCH Project (2024). LANDBENCH Soil Moisture Dataset v1.0'
      ],
      doi: '10.5281/zenodo.1234567',
      license: 'CC BY 4.0',
      publishedAt: '2024-05-01',
      updatedAt: '2025-01-15'
    },
    downloadUrl: '/nc_file/1_volumetric_soil_water_layer_1.nc',
    visualizationUrl: '/visualization/',
    variables: [
      { id: 'var-volumetric-soil-water-layer', name: 'volumetric_soil_water_layer', description: 'Volumetric Soil Water Layer', unit: 'm³/m³' }
    ],
    files: [
      { id: 'f-landbench-001', variableId: 'volumetric_soil_water_layer', year: 2020, filename: '1_volumetric_soil_water_layer_1.nc', size: 189751201, format: 'NC', downloadUrl: '/nc_file/1_volumetric_soil_water_layer_1.nc' }
    ]
  },
  {
    id: 'ds-001',
    name: 'Global Soil Moisture Dataset',
    description: 'Global soil moisture data from 1980 to 2023',
    longDescription: 'This dataset provides comprehensive global soil moisture observations derived from satellite remote sensing and ground-based measurements.',
    version: '2.1',
    accessLevel: 'Public',
    imageUrl: '/images/datasets/soil-moisture.jpg',
    meta: {
      startYear: 1980,
      endYear: 2023,
      minLat: -90,
      maxLat: 90,
      minLon: -180,
      maxLon: 180,
      regions: ['Global']
    },
    features: [
      'High spatial resolution (0.1 degree)',
      'Daily temporal resolution',
      'Multi-source data fusion',
      
      'Quality control flags'
    ],
    resolution: '0.1°',
    format: 'NetCDF4',
    updateFrequency: 'Monthly',
    citation: 'Research Team et al. (2024). Global Soil Moisture Dataset v2.1',
    publication: {
      references: [
        'Research Team et al. (2024). Global Soil Moisture Dataset v2.1'
      ],
      doi: '10.1234/global-sm.v2.1',
      license: 'CC BY-NC 4.0',
      publishedAt: '2024-02-10',
      updatedAt: '2024-11-30'
    },
    downloadUrl: '/downloads/soil-moisture-v2.1.zip',
    visualizationUrl: '/visualization/',
    variables: [
      { id: 'var-swvl', name: 'SWVL', description: 'Volumetric Soil Water Layer', unit: 'm³/m³' },
      { id: 'var-sm', name: 'SM', description: 'Soil Moisture', unit: 'kg/m²' }
    ],
    files: [
      { id: 'f1', variableId: 'SWVL', year: 2020, filename: 'SWVL_2020.nc', size: 125000000, format: 'NC', downloadUrl: '/downloads/SWVL_2020.nc' }
    ]
  }
];

class DatasetService {
  // 获取所有数据集列表（带筛选）
  async getDatasets(params?: DatasetFilterParams): Promise<Dataset[]> {
    if (shouldUseRealApi('datasets')) {
      try {
        const queryParams = new URLSearchParams();
        if (params?.keyword) queryParams.append('keyword', params.keyword);
        if (params?.region) queryParams.append('region', params.region);
        if (params?.years?.length) queryParams.append('years', params.years.join(','));
        if (params?.variables?.length) queryParams.append('variables', params.variables.join(','));

        const queryString = queryParams.toString();
        const endpoint = queryString ? `/datasets?${queryString}` : '/datasets';
        const response = await httpClient.get<DatasetDto[]>(endpoint);
        return response.map(dto => mapDtoToDataset(dto));
      } catch (error) {
        console.error('Failed to fetch datasets:', error);
        return [];
      }
    }

    // Mock data filtering
    let filtered = [...MOCK_DATASETS];

    if (params?.keyword) {
      const keyword = params.keyword.toLowerCase();
      filtered = filtered.filter(ds =>
        ds.name.toLowerCase().includes(keyword) ||
        ds.description.toLowerCase().includes(keyword)
      );
    }

    if (params?.region) {
      filtered = filtered.filter(ds =>
        ds.meta.regions.some(r => r.toLowerCase().includes(params.region!.toLowerCase()))
      );
    }

    if (params?.years?.length) {
      filtered = filtered.filter(ds =>
        params.years!.some(y => y >= ds.meta.startYear && y <= ds.meta.endYear)
      );
    }

    if (params?.variables?.length) {
      filtered = filtered.filter(ds =>
        ds.variables?.some(v => params.variables!.includes(v.name))
      );
    }

    return filtered;
  }

  // 获取数据集详情
  async getDatasetDetail(id: string): Promise<Dataset | null> {
    if (shouldUseRealApi('datasets')) {
      try {
        const [datasetDto, variableDtos] = await Promise.all([
          httpClient.get<DatasetDto>(`/datasets/${id}`),
          httpClient.get<VariableDto[]>(`/datasets/${id}/variables`)
        ]);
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
      } catch (error) {
        console.error('Failed to fetch dataset detail:', error);
        return null;
      }
    }

    return MOCK_DATASETS.find(ds => ds.id === id) || null;
  }

  async getAllKeywords(): Promise<{ id?: number; name: string }[]> {
    if (shouldUseRealApi('datasets')) {
      try {
        return await httpClient.get<{ id?: number; name: string }[]>(`/datasets/keywords`);
      } catch (error) {
        console.error('Failed to fetch keywords:', error);
        return [];
      }
    }

    const keywordMap = new Map<string, { id?: number; name: string }>();
    MOCK_DATASETS.forEach(dataset => {
      dataset.keywords?.forEach(keyword => {
        if (!keywordMap.has(keyword.name)) {
          keywordMap.set(keyword.name, keyword);
        }
      });
    });

    return Array.from(keywordMap.values()).sort((a, b) => a.name.localeCompare(b.name));
  }

  async getAllVariables(): Promise<{ name: string; description: string; unit?: string }[]> {
    if (shouldUseRealApi('datasets')) {
      try {
        const datasets = await this.getDatasets();
        const variableMap = new Map<string, { name: string; description: string; unit?: string }>();

        for (const dataset of datasets) {
          const detail = await this.getDatasetDetail(dataset.id);
          detail?.variables?.forEach(variable => {
            if (!variableMap.has(variable.name)) {
              variableMap.set(variable.name, {
                name: variable.name,
                description: variable.description || '',
                unit: variable.unit
              });
            }
          });
        }

        return Array.from(variableMap.values()).sort((a, b) => a.name.localeCompare(b.name));
      } catch (error) {
        console.error('Failed to fetch variables:', error);
        return [];
      }
    }

    const variables = new Map<string, { name: string; description: string; unit?: string }>();

    MOCK_DATASETS.forEach(ds => {
      ds.variables?.forEach(v => {
        if (!variables.has(v.name)) {
          variables.set(v.name, {
            name: v.name,
            description: v.description,
            unit: v.unit
          });
        }
      });
    });

    return Array.from(variables.values()).sort((a, b) => a.name.localeCompare(b.name));
  }

  // 获取所有可用年份
  async getAllYears(): Promise<number[]> {
    if (shouldUseRealApi('datasets')) {
      try {
        const datasets = await this.getDatasets();
        const years = new Set<number>();
        for (const ds of datasets) {
          for (let y = ds.meta.startYear; y <= ds.meta.endYear; y++) {
            years.add(y);
          }
        }
        return Array.from(years).sort((a, b) => b - a);
      } catch (error) {
        console.error('Failed to fetch years:', error);
        return [];
      }
    }

    const years = new Set<number>();

    MOCK_DATASETS.forEach(ds => {
      for (let y = ds.meta.startYear; y <= ds.meta.endYear; y++) {
        years.add(y);
      }
    });

    return Array.from(years).sort((a, b) => b - a);
  }

  // 获取数据集文件列表（按年份和变量筛选）
  async getDatasetFiles(
    datasetId: string,
    options?: { years?: number[]; variables?: string[] }
  ): Promise<Dataset['files']> {
    const dataset = await this.getDatasetDetail(datasetId);
    if (!dataset?.files) return [];

    let files = [...dataset.files];

    if (options?.years?.length) {
      files = files.filter(f => options.years!.includes(f.year));
    }

    if (options?.variables?.length) {
      const variableNames = new Set(options.variables);
      files = files.filter(f => variableNames.has(f.variableId));
    }

    return files;
  }
}

export const datasetService = new DatasetService();
