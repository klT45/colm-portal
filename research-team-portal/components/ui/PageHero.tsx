import React from 'react';

interface PageHeroProps {
  title: string;
  subtitle?: string;
}

export const PageHero: React.FC<PageHeroProps> = ({ title, subtitle }) => (
  <div className="relative overflow-hidden border-b border-slate-200 bg-gradient-to-b from-slate-100 via-white to-slate-50">
    <div className="absolute inset-0 pointer-events-none">
      <div className="absolute -top-24 -right-24 h-80 w-80 rounded-none bg-blue-600/10 blur-3xl" />
      <div className="absolute -bottom-28 -left-24 h-96 w-96 rounded-none bg-slate-900/10 blur-3xl" />
    </div>
    <div className="relative mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <div className="max-w-4xl">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">{title}</h1>
        {subtitle && (
          <p className="mt-3 max-w-3xl text-base leading-7 text-slate-600 md:text-lg">{subtitle}</p>
        )}
      </div>
    </div>
  </div>
);
