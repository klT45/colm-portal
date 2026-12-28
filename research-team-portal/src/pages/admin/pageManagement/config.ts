import type { ManualItem } from '../../../types/documents';
import { RoutePath } from '../../../types';
import {
  AboutCareersPageContentV1,
  safeParseAboutCareersContent as parseAboutCareersContent,
} from '../../about/aboutCareersContent';
import {
  AboutHistoryPageContentV1,
  safeParseAboutHistoryContent as parseAboutHistoryContent,
} from '../../about/aboutHistoryContent';
import {
  AboutOverviewPageContentV1,
  safeParseAboutOverviewContent as parseAboutOverviewContent,
} from '../../about/aboutOverviewContent';

export type LanguageKey = 'cn' | 'en';
export type ManagedPageKey =
  | 'home'
  | 'about-overview'
  | 'about-history'
  | 'about-research'
  | 'about-careers'
  | 'infrastructure'
  | 'training';
export type HomeSectionKey = 'hero' | 'stats' | 'news';

export const PAGE_SCHEMA_VERSION = 1 as const;

export type LocalizedValue<T> = {
  cn?: T;
  en?: T;
};

export type HomeLayoutSchemaV1 = {
  version: typeof PAGE_SCHEMA_VERSION;
  sections: HomeSectionKey[];
};

export type HomeHeroContent = {
  title?: string;
  description?: string;
};

export type HomeSectionIntro = {
  eyebrow?: string;
  title?: string;
  description?: string;
};

export type HomeQuickStatContent = {
  label?: string;
  value?: string;
};

export type HomeSlideContent = {
  image?: string;
  title?: string;
  timeResolution?: string;
  dataTime?: string;
  description?: string;
  tags?: string[];
  route?: string;
};

export type HomeHighlightContent = {
  title?: string;
  description?: string;
  image?: string;
  tag?: string;
  route?: string;
};

export type HomeProductEntryContent = {
  title?: string;
  description?: string;
  image?: string;
  route?: string;
};

export type HomePageContentV1 = {
  version: typeof PAGE_SCHEMA_VERSION;
  hero?: LocalizedValue<HomeHeroContent>;
  highlightSection?: LocalizedValue<HomeSectionIntro>;
  productSection?: LocalizedValue<HomeSectionIntro>;
  quickStats?: LocalizedValue<HomeQuickStatContent[]>;
  heroSlides?: LocalizedValue<HomeSlideContent[]>;
  highlightCards?: LocalizedValue<HomeHighlightContent[]>;
  productEntries?: LocalizedValue<HomeProductEntryContent[]>;
};

export type ResearchLandModelSection = {
  title?: string;
  subtitle?: string;
  focusText?: string;
  components?: string[];
  phenologyText?: string;
};

export type ResearchLandProcessSection = {
  subtitle?: string;
  content?: string;
};

export type ResearchCouplingSection = {
  title?: string;
  content?: string;
  models?: string[];
};

export type ResearchLandDataSection = {
  title?: string;
  content?: string;
  datasets?: string[];
};

export type ResearchSectionsContent = {
  landModel?: ResearchLandModelSection;
  landProcess?: ResearchLandProcessSection;
  coupling?: ResearchCouplingSection;
  landData?: ResearchLandDataSection;
};

export type ResearchPageContentV1 = {
  version: typeof PAGE_SCHEMA_VERSION;
  intro?: LocalizedValue<string>;
  sections?: LocalizedValue<ResearchSectionsContent>;
};

export type InfrastructureSpecItem = {
  label?: string;
  value?: string;
};

export type InfrastructureHardwareSystem = {
  name?: string;
  specs?: InfrastructureSpecItem[];
};

export type InfrastructureHardwareSection = {
  title?: string;
  hpc?: {
    title?: string;
    systems?: InfrastructureHardwareSystem[];
  };
};

export type InfrastructureSoftwareCategory = {
  name?: string;
  items?: string[];
};

export type InfrastructureSoftwareSection = {
  title?: string;
  categories?: InfrastructureSoftwareCategory[];
};

export type InfrastructureUserManualSection = {
  title?: string;
  items?: ManualItem[];
};

export type InfrastructurePageContentV1 = {
  version: typeof PAGE_SCHEMA_VERSION;
  intro?: LocalizedValue<string>;
  hardware?: LocalizedValue<InfrastructureHardwareSection>;
  software?: LocalizedValue<InfrastructureSoftwareSection>;
  userManuals?: LocalizedValue<InfrastructureUserManualSection>;
};

export type TrainingIntroCourse = {
  id?: string;
  title?: string;
  description?: string;
  duration?: string;
  level?: string;
  iconKey?: string;
  color?: string;
};

export type TrainingFeatureCard = {
  title?: string;
  description?: string;
  iconKey?: string;
  color?: string;
};

export type TrainingIntroSection = {
  courses?: TrainingIntroCourse[];
  featureCards?: TrainingFeatureCard[];
};

export type TrainingDownloadItem = {
  name?: string;
  size?: string;
  format?: string;
};

export type TrainingDownloadCategory = {
  id?: string;
  title?: string;
  iconKey?: string;
  color?: string;
  items?: TrainingDownloadItem[];
};

export type TrainingDownloadNote = {
  title?: string;
  description?: string;
};

export type TrainingDownloadSection = {
  categories?: TrainingDownloadCategory[];
  note?: TrainingDownloadNote;
};

export type TrainingPageContentV1 = {
  version: typeof PAGE_SCHEMA_VERSION;
  intro?: LocalizedValue<TrainingIntroSection>;
  download?: LocalizedValue<TrainingDownloadSection>;
};

export type { AboutCareersPageContentV1 };
export type { AboutHistoryPageContentV1, AboutOverviewPageContentV1 };

export const homeSectionKeys: HomeSectionKey[] = ['hero', 'stats', 'news'];

export const defaultHomeLayout: HomeLayoutSchemaV1 = {
  version: PAGE_SCHEMA_VERSION,
  sections: ['hero', 'stats', 'news'],
};

export const defaultHomeContent: HomePageContentV1 = {
  version: PAGE_SCHEMA_VERSION,
  hero: {
    cn: { title: '', description: '' },
    en: { title: '', description: '' },
  },
  highlightSection: {
    cn: { eyebrow: '', title: '', description: '' },
    en: { eyebrow: '', title: '', description: '' },
  },
  productSection: {
    cn: { eyebrow: '', title: '', description: '' },
    en: { eyebrow: '', title: '', description: '' },
  },
  quickStats: {
    cn: [],
    en: [],
  },
  heroSlides: {
    cn: [],
    en: [],
  },
  highlightCards: {
    cn: [],
    en: [],
  },
  productEntries: {
    cn: [],
    en: [],
  },
};

export const defaultResearchContent: ResearchPageContentV1 = {
  version: PAGE_SCHEMA_VERSION,
  intro: {
    cn: '',
    en: '',
  },
  sections: {
    cn: {
      landModel: { title: '', subtitle: '', focusText: '', components: [], phenologyText: '' },
      landProcess: { subtitle: '', content: '' },
      coupling: { title: '', content: '', models: [] },
      landData: { title: '', content: '', datasets: [] },
    },
    en: {
      landModel: { title: '', subtitle: '', focusText: '', components: [], phenologyText: '' },
      landProcess: { subtitle: '', content: '' },
      coupling: { title: '', content: '', models: [] },
      landData: { title: '', content: '', datasets: [] },
    },
  },
};

export const defaultInfrastructureContent: InfrastructurePageContentV1 = {
  version: PAGE_SCHEMA_VERSION,
  intro: {
    cn: '',
    en: '',
  },
  hardware: {
    cn: {
      title: '',
      hpc: {
        title: '',
        systems: [],
      },
    },
    en: {
      title: '',
      hpc: {
        title: '',
        systems: [],
      },
    },
  },
  software: {
    cn: {
      title: '',
      categories: [],
    },
    en: {
      title: '',
      categories: [],
    },
  },
  userManuals: {
    cn: {
      title: '',
      items: [],
    },
    en: {
      title: '',
      items: [],
    },
  },
};

export const defaultTrainingContent: TrainingPageContentV1 = {
  version: PAGE_SCHEMA_VERSION,
  intro: {
    cn: { courses: [], featureCards: [] },
    en: { courses: [], featureCards: [] },
  },
  download: {
    cn: {
      categories: [],
      note: { title: '', description: '' },
    },
    en: {
      categories: [],
      note: { title: '', description: '' },
    },
  },
};

export const defaultAboutCareersContent: AboutCareersPageContentV1 = {
  version: PAGE_SCHEMA_VERSION,
  intro: { cn: { paragraphs: [] }, en: { paragraphs: [] } },
  master: {
    cn: { requirementsTitle: '', requirements: [], recommendationTitle: '', recommendations: [] },
    en: { requirementsTitle: '', requirements: [], recommendationTitle: '', recommendations: [] },
  },
  phd: {
    cn: { requirementsTitle: '', requirements: [] },
    en: { requirementsTitle: '', requirements: [] },
  },
  postdoc: {
    cn: {
      positionsTitle: '',
      tableHeaders: [],
      positions: [],
      researchDirectionsTitle: '',
      researchDirections: [],
      benefitsTitle: '',
      benefits: [],
    },
    en: {
      positionsTitle: '',
      tableHeaders: [],
      positions: [],
      researchDirectionsTitle: '',
      researchDirections: [],
      benefitsTitle: '',
      benefits: [],
    },
  },
  faculty: {
    cn: { items: [] },
    en: { items: [] },
  },
};

export const defaultAboutHistoryContent: AboutHistoryPageContentV1 = {
  version: PAGE_SCHEMA_VERSION,
  timeline: { cn: [], en: [] },
};

export const defaultAboutOverviewContent: AboutOverviewPageContentV1 = {
  version: PAGE_SCHEMA_VERSION,
  intro: { cn: { paragraphs: [] }, en: { paragraphs: [] } },
  visual: {
    cn: { imageUrl: '', alt: '' },
    en: { imageUrl: '', alt: '' },
  },
};

export const routeOptions = [
  RoutePath.HOME,
  RoutePath.ABOUT,
  RoutePath.PRODUCTS,
  RoutePath.DATASETS,
  RoutePath.INFRASTRUCTURE,
  RoutePath.LEARNING,
  RoutePath.PUBLICATIONS,
  RoutePath.TRAINING_CLASS,
];

export const pageMeta: Record<
  ManagedPageKey,
  {
    labelCn: string;
    labelEn: string;
    descCn: string;
    descEn: string;
    supportsLayout: boolean;
    jsonOnly: boolean;
  }
> = {
  home: {
    labelCn: '首页',
    labelEn: 'Homepage',
    descCn: '首页布局与业务内容',
    descEn: 'Homepage layout and business content',
    supportsLayout: true,
    jsonOnly: false,
  },
  'about-research': {
    labelCn: '关于我们 / 研究方向',
    labelEn: 'About / Research',
    descCn: '研究方向页面内容',
    descEn: 'Research page content',
    supportsLayout: false,
    jsonOnly: true,
  },
  'about-overview': {
    labelCn: '关于我们 / 概览',
    labelEn: 'About / Overview',
    descCn: '团队概览导语与展示图片',
    descEn: 'Overview introduction copy and showcase image',
    supportsLayout: false,
    jsonOnly: false,
  },
  'about-history': {
    labelCn: '关于我们 / 历史',
    labelEn: 'About / History',
    descCn: '发展时间线与历史影像',
    descEn: 'Timeline milestones and archive imagery',
    supportsLayout: false,
    jsonOnly: false,
  },
  'about-careers': {
    labelCn: '关于我们 / 招生招聘',
    labelEn: 'About / Careers',
    descCn: '招生、博士后与师资招募内容',
    descEn: 'Admissions, postdoc, and faculty recruitment content',
    supportsLayout: false,
    jsonOnly: false,
  },
  infrastructure: {
    labelCn: '计算设施',
    labelEn: 'Infrastructure',
    descCn: '设施与软件能力页面内容',
    descEn: 'Infrastructure and capability page content',
    supportsLayout: false,
    jsonOnly: true,
  },
  training: {
    labelCn: '培训班',
    labelEn: 'Training',
    descCn: '培训页面内容',
    descEn: 'Training page content',
    supportsLayout: false,
    jsonOnly: true,
  },
};

export const previewSectionMap: Record<HomeSectionKey, { cn: string; en: string }> = {
  hero: { cn: '主视觉', en: 'Hero' },
  stats: { cn: '内容聚合', en: 'Highlights' },
  news: { cn: '产品入口', en: 'Products' },
};

export const safeParseLayoutSchema = (raw: string | null | undefined): HomeLayoutSchemaV1 | null => {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    const sections = Array.isArray(parsed?.sections) ? parsed.sections : [];
    const normalized = sections.filter((item: unknown): item is HomeSectionKey =>
      homeSectionKeys.includes(item as HomeSectionKey)
    );
    return {
      version: PAGE_SCHEMA_VERSION,
      sections: normalized.length > 0 ? normalized : defaultHomeLayout.sections,
    };
  } catch {
    return null;
  }
};

export const safeParseHomeContent = (raw: string | null | undefined): HomePageContentV1 | null => {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    return { ...defaultHomeContent, ...(parsed as HomePageContentV1), version: PAGE_SCHEMA_VERSION };
  } catch {
    return null;
  }
};

export const safeParseResearchContent = (raw: string | null | undefined): ResearchPageContentV1 | null => {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    return {
      ...defaultResearchContent,
      ...(parsed as ResearchPageContentV1),
      version: PAGE_SCHEMA_VERSION,
    };
  } catch {
    return null;
  }
};

export const safeParseInfrastructureContent = (
  raw: string | null | undefined
): InfrastructurePageContentV1 | null => {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    return {
      ...defaultInfrastructureContent,
      ...(parsed as InfrastructurePageContentV1),
      version: PAGE_SCHEMA_VERSION,
    };
  } catch {
    return null;
  }
};

export const safeParseTrainingContent = (raw: string | null | undefined): TrainingPageContentV1 | null => {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    return {
      ...defaultTrainingContent,
      ...(parsed as TrainingPageContentV1),
      version: PAGE_SCHEMA_VERSION,
    };
  } catch {
    return null;
  }
};

export const safeParseAboutCareersContent = (
  raw: string | null | undefined
): AboutCareersPageContentV1 | null => {
  return parseAboutCareersContent(raw);
};

export const safeParseAboutHistoryContent = (
  raw: string | null | undefined
): AboutHistoryPageContentV1 | null => {
  return parseAboutHistoryContent(raw);
};

export const safeParseAboutOverviewContent = (
  raw: string | null | undefined
): AboutOverviewPageContentV1 | null => {
  return parseAboutOverviewContent(raw);
};

export const serializePageContent = <T extends { version: typeof PAGE_SCHEMA_VERSION }>(value: T) =>
  JSON.stringify({ ...value, version: PAGE_SCHEMA_VERSION });

export const prettyJson = (value: unknown) => JSON.stringify(value, null, 2);

export const getLocalizedObject = <T extends object>(value: LocalizedValue<T> | undefined, lang: LanguageKey): T => {
  return (value?.[lang] || {}) as T;
};

export const getLocalizedArray = <T,>(value: LocalizedValue<T[]> | undefined, lang: LanguageKey): T[] => {
  return Array.isArray(value?.[lang]) ? (value?.[lang] as T[]) : [];
};

export const updateLocalizedArray = <T,>(
  content: HomePageContentV1,
  key: 'quickStats' | 'heroSlides' | 'highlightCards' | 'productEntries',
  lang: LanguageKey,
  nextValue: T[]
): HomePageContentV1 => ({
  ...content,
  [key]: {
    ...(content[key] || {}),
    [lang]: nextValue,
  },
});

export const isNotFoundMessage = (error: unknown) =>
  String((error as any)?.message || '').toLowerCase().includes('page not found');

export const validateJson = (value: string) => {
  JSON.parse(value);
};
