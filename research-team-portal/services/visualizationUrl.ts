import { rewriteLocalServiceUrl } from './localUrl';

const DEFAULT_VISUALIZATION_URL = '/visualization/';

export const resolveVisualizationUrl = (value?: string | null) => {
  const raw = (value ?? '').trim() || DEFAULT_VISUALIZATION_URL;

  if (/^https?:\/\//i.test(raw)) {
    return rewriteLocalServiceUrl(raw, { '5000': '/visualization' });
  }

  if (raw === '/visualization') {
    return DEFAULT_VISUALIZATION_URL;
  }

  return raw;
};

export const buildDatasetVisualizationUrl = (value: string | undefined | null, datasetId: string) => {
  const baseUrl = resolveVisualizationUrl(value);
  const separator = baseUrl.includes('?') ? '&' : '?';
  return baseUrl.includes('?dataset=')
    ? baseUrl
    : `${baseUrl}${separator}dataset=${encodeURIComponent(datasetId)}`;
};
