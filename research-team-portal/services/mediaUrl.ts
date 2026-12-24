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

export const resolveMediaUrl = (value?: string | null) => {
  if (!value) return '';
  if (/^https?:\/\//i.test(value)) {
    return rewriteLocalServiceUrl(value, { '8005': '/' });
  }
  if (/^\/\//i.test(value) || value.startsWith('data:') || value.startsWith('blob:')) {
    return value;
  }
  if (value.startsWith('/uploads/')) {
    return `${getOriginFromApiBase()}${value}`;
  }
  return value;
};
