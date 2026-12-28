import { httpClient } from './httpClient';
import { NewsItem, TeamMember, ProductItem, ResearchArea, Facility, DatasetDetail, ResearchProject, Publication } from '../types';
import { ModelItem } from '../types/models';
import { describeApiError, isDevMockEnabled, loadPortalMocks, requireArray } from './mockMode';
import { resolveMediaUrl } from './mediaUrl';
import { resolveVisualizationUrl } from './visualizationUrl';

// Simulate network delay for mock data
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

const normalizeProductItem = (product: ProductItem): ProductItem => ({
  ...product,
  previewImageUrl: resolveMediaUrl(product.previewImageUrl),
});

const normalizeDatasetDetail = (dataset: DatasetDetail): DatasetDetail => ({
  ...dataset,
  imageUrl: resolveMediaUrl(dataset.imageUrl),
  introImageUrl: resolveMediaUrl(dataset.introImageUrl),
  previewDownloadUrl: resolveMediaUrl(dataset.previewDownloadUrl),
  previewImageUrl: resolveMediaUrl(dataset.previewImageUrl),
  visualizationUrl: resolveVisualizationUrl(dataset.visualizationUrl),
});

export const apiService = {
  // News
  getNews: async (lang: 'en' | 'cn'): Promise<NewsItem[]> => {
    if (isDevMockEnabled()) {
      const { MOCK_NEWS_CN, MOCK_NEWS_EN } = await loadPortalMocks();
      await delay(300);
      return lang === 'cn' ? MOCK_NEWS_CN : MOCK_NEWS_EN;
    }
    try {
      const result = await httpClient.get<NewsItem[]>('/news', { lang });
      return requireArray<NewsItem>(result, 'News API');
    } catch (error) {
      throw describeApiError('Failed to load news', error);
    }
  },

  // Team Members
  getTeam: async (lang: 'en' | 'cn'): Promise<TeamMember[]> => {
    const result = await httpClient.get<TeamMember[]>('/team', { lang });
    if (!Array.isArray(result)) {
      throw new Error('Team API returned invalid data.');
    }
    return result;
  },

  // Team Member Detail (requires auth)
  getTeamMemberDetail: async (id: string, lang: 'en' | 'cn'): Promise<TeamMember | null> => {
    const result = await httpClient.get<TeamMember>(`/team/${id}/detail`, { lang });
    return result?.id ? result : null;
  },

  // Products
  getProducts: async (lang: 'en' | 'cn'): Promise<ProductItem[]> => {
    if (isDevMockEnabled()) {
      const { MOCK_PRODUCTS_CN, MOCK_PRODUCTS_EN } = await loadPortalMocks();
      await delay(300);
      return lang === 'cn' ? MOCK_PRODUCTS_CN : MOCK_PRODUCTS_EN;
    }
    try {
      const products = await httpClient.get<ProductItem[]>('/products', { lang });
      return requireArray<ProductItem>(products, 'Products API').map(normalizeProductItem);
    } catch (error) {
      throw describeApiError('Failed to load products', error);
    }
  },

  // Products by type
  getProductsByType: async (type: string, lang: 'en' | 'cn'): Promise<ProductItem[]> => {
    if (isDevMockEnabled()) {
      const { MOCK_PRODUCTS_CN, MOCK_PRODUCTS_EN } = await loadPortalMocks();
      await delay(300);
      const products = lang === 'cn' ? MOCK_PRODUCTS_CN : MOCK_PRODUCTS_EN;
      return products.filter(p => p.type === type);
    }
    try {
      const products = await httpClient.get<ProductItem[]>(`/products/type/${type}`, { lang });
      return requireArray<ProductItem>(products, 'Products API').map(normalizeProductItem);
    } catch (error) {
      throw describeApiError('Failed to load products by type', error);
    }
  },

  // Product Detail (requires auth)
  getProductDetail: async (id: string, lang: 'en' | 'cn'): Promise<DatasetDetail | null> => {
    if (isDevMockEnabled()) {
      const { MOCK_DATASET_DETAILS_CN, MOCK_DATASET_DETAILS_EN } = await loadPortalMocks();
      await delay(300);
      const details = lang === 'cn' ? MOCK_DATASET_DETAILS_CN : MOCK_DATASET_DETAILS_EN;
      return details.find(d => d.id === id) || null;
    }
    try {
      const detail = await httpClient.get<DatasetDetail>(`/products/${id}/detail`, { lang });
      return detail?.id ? normalizeDatasetDetail(detail) : null;
    } catch (error) {
      throw describeApiError('Failed to load dataset detail', error);
    }
  },

  // Research Areas
  getResearchAreas: async (lang: 'en' | 'cn'): Promise<ResearchArea[]> => {
    if (isDevMockEnabled()) {
      const { MOCK_RESEARCH_CN, MOCK_RESEARCH_EN } = await loadPortalMocks();
      await delay(300);
      return lang === 'cn' ? MOCK_RESEARCH_CN : MOCK_RESEARCH_EN;
    }
    try {
      const result = await httpClient.get<ResearchArea[]>('/research-areas', { lang });
      return requireArray<ResearchArea>(result, 'Research areas API');
    } catch (error) {
      throw describeApiError('Failed to load research areas', error);
    }
  },

  // Facilities
  getFacilities: async (lang: 'en' | 'cn'): Promise<Facility[]> => {
    if (isDevMockEnabled()) {
      const { MOCK_FACILITIES_CN, MOCK_FACILITIES_EN } = await loadPortalMocks();
      await delay(300);
      return lang === 'cn' ? MOCK_FACILITIES_CN : MOCK_FACILITIES_EN;
    }
    try {
      const result = await httpClient.get<Facility[]>('/facilities', { lang });
      return requireArray<Facility>(result, 'Facilities API');
    } catch (error) {
      throw describeApiError('Failed to load facilities', error);
    }
  },

  // Dataset Detail (legacy method, use getProductDetail instead)
  getDatasetDetail: async (id: string, lang: 'en' | 'cn'): Promise<DatasetDetail | null> => {
    return apiService.getProductDetail(id, lang);
  },

  // Software
  getSoftware: async (): Promise<any[]> => {
    try {
      return await httpClient.get<any[]>('/software');
    } catch (error) {
      console.warn('Failed to fetch software:', error);
      return [];
    }
  },

  // Document Types
  getDocTypes: async (): Promise<any[]> => {
    try {
      return await httpClient.get<any[]>('/docs/types');
    } catch (error) {
      console.warn('Failed to fetch doc types:', error);
      return [];
    }
  },

  // Documents
  getDocs: async (): Promise<any[]> => {
    try {
      return await httpClient.get<any[]>('/docs');
    } catch (error) {
      console.warn('Failed to fetch docs:', error);
      return [];
    }
  },

  // Documents by type
  getDocsByType: async (typeId: number): Promise<any[]> => {
    try {
      return await httpClient.get<any[]>(`/docs/type/${typeId}`);
    } catch (error) {
      console.warn('Failed to fetch docs by type:', error);
      return [];
    }
  },

  // Research Projects
  getResearchProjects: async (): Promise<ResearchProject[]> => {
    try {
      return await httpClient.get<ResearchProject[]>('/research-projects');
    } catch (error) {
      console.warn('Failed to fetch research projects:', error);
      return [];
    }
  },

  // Publications
  getPublications: async (): Promise<Publication[]> => {
    try {
      return await httpClient.get<Publication[]>('/publications');
    } catch (error) {
      console.warn('Failed to fetch publications:', error);
      return [];
    }
  },

  getPublicationsByType: async (type: string): Promise<Publication[]> => {
    try {
      return await httpClient.get<Publication[]>(`/publications/type/${encodeURIComponent(type)}`);
    } catch (error) {
      console.warn('Failed to fetch publications by type:', error);
      return [];
    }
  },

  // Models
  getModels: async (): Promise<ModelItem[]> => {
    try {
      return await httpClient.get<ModelItem[]>('/models');
    } catch (error) {
      console.warn('Failed to fetch models:', error);
      return [];
    }
  }
};
