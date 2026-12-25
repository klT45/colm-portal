import { Dataset, DatasetFilterParams } from '../types/dataset';
import { httpClient } from './httpClient';
import { shouldUseRealApi } from './runtimeDataSource';
import { MOCK_DATASETS } from '../mocks/datasets';
import { DatasetDto, VariableDto, mapDtoToDataset, mapDatasetDetail } from './datasetMapper';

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
        return mapDatasetDetail(datasetDto, variableDtos);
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
