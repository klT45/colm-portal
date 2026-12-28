import React, { createContext, useContext, useState, ReactNode, useCallback, useRef } from 'react';
import { translations } from './translations';

type Language = 'en' | 'cn';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (text: string) => string;
  translateAsync: (text: string) => Promise<string>;
}

// 翻译缓存（用于同步访问）

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);
const syncTranslationCache = new Map<string, string>();

export const LanguageProvider = ({ children }: { children?: ReactNode }) => {
  const [language, setLanguage] = useState<Language>('en');
  const [, forceUpdate] = useState({});
  const translatingTexts = useRef<Set<string>>(new Set());

  // 同步翻译函数 - 优先使用缓存
  const t = useCallback((text: string): string => {
    // 空文本直接返回
    if (!text || text.trim() === '') {
      return text;
    }

    // 检查是否有旧的翻译key（向后兼容）- 对所有语言都检查
    const oldTranslation = (translations[language] as any)[text];
    if (oldTranslation) {
      return oldTranslation;
    }

    // 如果是英文环境，直接返回原文
    if (language === 'en') {
      return text;
    }

    // 检查同步缓存
    const cacheKey = `${text}_${language}`;
    if (syncTranslationCache.has(cacheKey)) {
      return syncTranslationCache.get(cacheKey)!;
    }

    // 如果没有缓存且未在翻译中，触发异步翻译
    if (!translatingTexts.current.has(cacheKey)) {
      translatingTexts.current.add(cacheKey);
      
      Promise.resolve(text).then(translated => {
        syncTranslationCache.set(cacheKey, translated);
        translatingTexts.current.delete(cacheKey);
        // 触发重新渲染
        forceUpdate({});
      }).catch(error => {
        console.error('Translation error:', error);
        translatingTexts.current.delete(cacheKey);
      });
    }

    // 返回原文（首次渲染时）
    return text;
  }, [language]);

  // 异步翻译函数
  const translateAsync = useCallback(async (text: string): Promise<string> => {
    if (!text || text.trim() === '') {
      return text;
    }

    // 检查旧翻译 - 对所有语言都检查
    const oldTranslation = (translations[language] as any)[text];
    if (oldTranslation) {
      return oldTranslation;
    }

    // 如果是英文环境，直接返回原文
    if (language === 'en') {
      return text;
    }

    // 检查缓存
    const cacheKey = `${text}_${language}`;
    if (syncTranslationCache.has(cacheKey)) {
      return syncTranslationCache.get(cacheKey)!;
    }

    // 执行翻译
    const translated = text;
    syncTranslationCache.set(cacheKey, translated);
    return translated;
  }, [language]);

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, translateAsync }}>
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
