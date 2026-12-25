export type DataDomain =
  | 'content'
  | 'datasets'
  | 'team'
  | 'news'
  | 'products'
  | 'research'
  | 'facilities';

const readBoolEnv = (value: unknown): boolean | undefined => {
  if (value === 'true') return true;
  if (value === 'false') return false;
  return undefined;
};

const globalUseRealApi = readBoolEnv(import.meta.env.VITE_USE_REAL_API) ?? false;

const domainEnvMap: Record<DataDomain, string | undefined> = {
  content: import.meta.env.VITE_USE_REAL_API_CONTENT,
  datasets: import.meta.env.VITE_USE_REAL_API_DATASETS,
  team: import.meta.env.VITE_USE_REAL_API_TEAM,
  news: import.meta.env.VITE_USE_REAL_API_NEWS,
  products: import.meta.env.VITE_USE_REAL_API_PRODUCTS,
  research: import.meta.env.VITE_USE_REAL_API_RESEARCH,
  facilities: import.meta.env.VITE_USE_REAL_API_FACILITIES,
};

export const shouldUseRealApi = (domain: DataDomain): boolean => {
  const domainValue = readBoolEnv(domainEnvMap[domain]);
  return domainValue ?? globalUseRealApi;
};

export const runtimeDataSource = {
  globalUseRealApi,
  shouldUseRealApi,
};
