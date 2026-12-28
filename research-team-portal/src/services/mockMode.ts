// Mock data is strictly opt-in for local development via VITE_USE_MOCKS=true.
// Production builds replace import.meta.env.DEV with false, so the dynamic
// imports guarded by it are removed by Rollup and never emitted into dist.

export const isDevMockEnabled = (): boolean =>
  import.meta.env.DEV && import.meta.env.VITE_USE_MOCKS === 'true';

type PortalMocksModule = typeof import('../mocks/portal');
type DatasetMocksModule = typeof import('../mocks/datasets');

export const loadPortalMocks = async (): Promise<PortalMocksModule> => {
  if (import.meta.env.DEV) {
    return import('../mocks/portal');
  }
  throw new Error('Mock data is only available in development builds.');
};

export const loadDatasetMocks = async (): Promise<DatasetMocksModule> => {
  if (import.meta.env.DEV) {
    return import('../mocks/datasets');
  }
  throw new Error('Mock data is only available in development builds.');
};

export const describeApiError = (action: string, error: unknown): Error => {
  const reason =
    error instanceof Error && error.message
      ? error.message
      : typeof error === 'string' && error
        ? error
        : 'Unknown network or server error';
  return new Error(`${action}: ${reason}`);
};

export const requireArray = <T>(value: unknown, label: string): T[] => {
  if (!Array.isArray(value)) {
    throw new Error(`${label} returned an invalid response (expected a list).`);
  }
  return value as T[];
};
