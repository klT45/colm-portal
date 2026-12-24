import { useState, useEffect } from 'react';
import { useLanguage } from '../contexts/LanguageContext';

/**
 * Hook for translating dynamic content (e.g., data from API)
 * @param text - Text to translate
 * @returns Translated text
 */
export function useTranslation(text: string): string {
  const { language, translateAsync } = useLanguage();
  const [translated, setTranslated] = useState(text);

  useEffect(() => {
    if (language === 'en') {
      setTranslated(text);
      return;
    }

    let cancelled = false;

    translateAsync(text).then(result => {
      if (!cancelled) {
        setTranslated(result);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [text, language, translateAsync]);

  return translated;
}

/**
 * Hook for translating multiple texts
 * @param texts - Array of texts to translate
 * @returns Array of translated texts
 */
export function useTranslations(texts: string[]): string[] {
  const { language, translateAsync } = useLanguage();
  const [translated, setTranslated] = useState(texts);

  useEffect(() => {
    if (language === 'en') {
      setTranslated(texts);
      return;
    }

    let cancelled = false;

    Promise.all(texts.map(text => translateAsync(text))).then(results => {
      if (!cancelled) {
        setTranslated(results);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [texts, language, translateAsync]);

  return translated;
}

/**
 * Hook for translating object properties
 * @param obj - Object with properties to translate
 * @param keys - Keys of properties to translate
 * @returns Object with translated properties
 */
export function useObjectTranslation<T extends Record<string, any>>(
  obj: T,
  keys: (keyof T)[]
): T {
  const { language, translateAsync } = useLanguage();
  const [translated, setTranslated] = useState<T>(obj);

  useEffect(() => {
    if (language === 'en') {
      setTranslated(obj);
      return;
    }

    let cancelled = false;

    const translateObject = async () => {
      const translatedObj = { ...obj } as T;
      
      for (const key of keys) {
        if (typeof obj[key] === 'string') {
          (translatedObj as Record<keyof T, unknown>)[key] = await translateAsync(obj[key] as string);
        }
      }

      if (!cancelled) {
        setTranslated(translatedObj);
      }
    };

    translateObject();

    return () => {
      cancelled = true;
    };
  }, [obj, keys, language, translateAsync]);

  return translated;
}
