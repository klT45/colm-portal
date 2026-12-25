export enum RoutePath {
  HOME = '/',
  ABOUT = '/about',
  PRODUCTS = '/products',
  DATASETS = '/datasets',
  INFRASTRUCTURE = '/infrastructure',
  LEARNING = '/learning',
  PUBLICATIONS = '/publications',
  TRAINING_CLASS = '/training',
  TRAINING_INTRO = '/training/intro',
  TRAINING_DOWNLOAD = '/training/download',
  LOGIN = '/login',
  FORGOT_PASSWORD = '/forgot-password',
  REGISTER = '/register',
  DASHBOARD = '/dashboard',
  PROFILE = '/profile',
  MAIL = '/mail',
  INTERNAL = '/internal',
  FORUM = '/forum',
}

export interface NavItem {
  label: string;
  path: RoutePath;
}

export interface NewsItem {
  id: string;
  title: string;
  date: string;
  summary: string;
  category: 'Research' | 'Event' | 'Product';
  imageUrl?: string;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  bio: string;
  avatarUrl: string;
  profileUrl?: string;
}

export interface DatasetMetadata {
  startYear: number;
  endYear: number;
  minLat: number;
  maxLat: number;
  minLon: number;
  maxLon: number;
  regions: string[];
}

export interface DatasetDetail {
  id: string;
  name: string;
  description: string;
  version: string;
  accessLevel: 'Public' | 'Restricted';
  imageUrl: string;
  introImageUrl?: string;
  meta: DatasetMetadata;
  // 详情页扩展字段
  longDescription: string;
  features: string[];
  variables: string[];
  resolution: string;
  format: string;
  updateFrequency: string;
  citation: string;
  downloadUrl?: string;
  previewDownloadUrl?: string;
  previewImageUrl?: string;
  visualizationUrl?: string;
  documentationUrl?: string;
}

export interface ProductItem {
  id: string;
  name: string;
  type: 'Dataset' | 'Model' | 'System';
  description: string;
  version: string;
  accessLevel: 'Public' | 'Restricted';
  previewImageUrl?: string;
  datasetMeta?: DatasetMetadata;
}

export interface ResearchArea {
  id: string;
  title: string;
  description: string;
  iconName: string;
}

export interface Facility {
  id: string;
  name: string;
  specs: string;
  accessInfo: string;
}

export interface ResearchProject {
  id: number;
  projectName: string;
  role: string;
  fundingAgency?: string;
  startYear: number;
  endYear?: number;
  description?: string;
}

export interface Publication {
  id: number;
  publicationType: '土地模型技术指南' | 'ISI索引期刊论文';
  title: string;
  authors?: string;
  year?: number;
  source?: string;
  url?: string;
  journal?: string;
  volume?: string;
  pages?: string;
  doi?: string;
}
