import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { translations } from './translations';

type Language = 'en' | 'cn';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (text: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider = ({ children }: { children?: ReactNode }) => {
  const [language, setLanguage] = useState<Language>('en');
  useEffect(() => {
    document.documentElement.lang = language === 'cn' ? 'zh-CN' : 'en';
  }, [language]);
  const t = useCallback((text: string): string => {
    const dictionary: Readonly<Record<string, string>> = translations[language];
    return Object.hasOwn(dictionary, text) ? dictionary[text] : text;
  }, [language]);

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
