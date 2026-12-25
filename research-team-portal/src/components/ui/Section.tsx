import React from 'react';

interface SectionProps {
  title?: string;
  subtitle?: string;
  children: React.ReactNode;
  className?: string;
  background?: 'white' | 'gray';
  compactHeader?: boolean;
}

export const Section: React.FC<SectionProps> = ({ 
  title, 
  subtitle, 
  children, 
  className = '', 
  background = 'white',
  compactHeader = false,
}) => {
  const bgClass = background === 'gray' ? 'bg-slate-50' : 'bg-white';
  
  return (
    <section className={`py-16 md:py-24 ${bgClass} ${className}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {(title || subtitle) && (
          <div className={`${compactHeader ? 'mb-8 px-5 py-5 md:px-6 md:py-6' : 'mb-12 px-6 py-7 md:px-8 md:py-8'} rounded-2xl border border-slate-200 bg-white/80 shadow-sm`}>
            {title && (
              <h2 className={`${compactHeader ? 'text-3xl md:text-[2.35rem]' : 'text-3xl md:text-4xl'} font-bold text-slate-900 tracking-tight`}>
                {title}
              </h2>
            )}
            {subtitle && (
              <p className={`${compactHeader ? 'mt-3 text-base leading-7' : 'mt-4 text-lg leading-relaxed'} max-w-3xl text-slate-600`}>
                {subtitle}
              </p>
            )}
            <div className={`${compactHeader ? 'mt-4' : 'mt-6'} h-1 w-24 rounded-full bg-blue-600`}></div>
          </div>
        )}
        {children}
      </div>
    </section>
  );
};
