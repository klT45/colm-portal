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

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  bio: string;
  avatarUrl: string;
  profileUrl?: string;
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
