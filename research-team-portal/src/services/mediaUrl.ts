import { isLocalServiceUrl, rewriteLocalServiceUrl, shouldUseCurrentOriginForLocalServices } from './localUrl';

const RAW_API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '').trim();

const getOriginFromApiBase = () => {
  if (typeof window === 'undefined') return '';
  if (
    !RAW_API_BASE_URL ||
    !/^https?:\/\//i.test(RAW_API_BASE_URL) ||
    (isLocalServiceUrl(RAW_API_BASE_URL) && shouldUseCurrentOriginForLocalServices())
  ) {
    return window.location.origin;
  }
  try {
    return new URL(RAW_API_BASE_URL).origin;
  } catch {
    return window.location.origin;
  }
};

const LEGACY_MOJIBAKE_ASSET_MAP: Record<string, string> = {
  '妯″紡.png': '模式.png',
  '%E5%A6%AF%E2%80%B3%E7%B4%A1.png': '%E6%A8%A1%E5%BC%8F.png',
};

const normalizeAssetValue = (value: string) =>
  Object.entries(LEGACY_MOJIBAKE_ASSET_MAP).reduce(
    (acc, [broken, fixed]) => acc.split(broken).join(fixed),
    value
  );

export const resolveMediaUrl = (value?: string | null) => {
  if (!value) return '';
  const normalized = normalizeAssetValue(value.trim());
  if (/^https?:\/\//i.test(normalized)) {
    return rewriteLocalServiceUrl(normalized, { '8005': '/' });
  }
  if (/^\/\//i.test(normalized) || normalized.startsWith('data:') || normalized.startsWith('blob:')) {
    return normalized;
  }
  if (normalized.startsWith('/uploads/')) {
    return `${getOriginFromApiBase()}${normalized}`;
  }
  return normalized;
};
