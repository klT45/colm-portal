/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL: string;
  readonly VITE_USE_REAL_API: string;
  readonly VITE_USE_REAL_API_CONTENT?: string;
  readonly VITE_USE_REAL_API_DATASETS?: string;
  readonly VITE_USE_REAL_API_TEAM?: string;
  readonly VITE_USE_REAL_API_NEWS?: string;
  readonly VITE_USE_REAL_API_PRODUCTS?: string;
  readonly VITE_USE_REAL_API_RESEARCH?: string;
  readonly VITE_USE_REAL_API_FACILITIES?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
