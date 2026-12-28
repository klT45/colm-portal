import React from 'react';

export const RouteFallback: React.FC = () => {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-none border border-slate-200 bg-white px-6 py-12 text-center text-sm text-slate-500">
        加载中... / Loading...
      </div>
    </div>
  );
};
