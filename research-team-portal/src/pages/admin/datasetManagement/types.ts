export type LanguageCode = 'en' | 'cn';

export type ActiveTab = 'info' | 'keywords' | 'variables';

export type FileBrowserTarget =
  | { kind: 'dataset'; field: 'downloadUrl' | 'documentationUrl' }
  | { kind: 'variable' }
  | null;
