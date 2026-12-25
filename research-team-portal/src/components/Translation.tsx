import React, { ReactNode } from 'react';
import { useTranslation } from '../hooks/useTranslation';

interface TranslationProps {
  children: string;
  fallback?: string;
}

/**
 * Component that automatically translates its text content
 * Usage: <Translation>Hello World</Translation>
 */
export const Translation: React.FC<TranslationProps> = ({ children, fallback }) => {
  const translated = useTranslation(children);
  
  return <>{translated || fallback || children}</>;
};

interface TranslateProps {
  text: string;
  fallback?: string;
}

/**
 * Component that translates a text prop
 * Usage: <Translate text="Hello World" />
 */
export const Translate: React.FC<TranslateProps> = ({ text, fallback }) => {
  const translated = useTranslation(text);
  
  return <>{translated || fallback || text}</>;
};

interface TranslateHTMLProps {
  html: string;
  fallback?: string;
}

/**
 * Component that translates HTML content
 * Usage: <TranslateHTML html="<p>Hello World</p>" />
 */
export const TranslateHTML: React.FC<TranslateHTMLProps> = ({ html, fallback }) => {
  const translated = useTranslation(html);
  
  return <div dangerouslySetInnerHTML={{ __html: translated || fallback || html }} />;
};
