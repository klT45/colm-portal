import type { ReactNode } from 'react';

interface StatCardProps {
  icon: ReactNode;
  label: string;
  value: number;
  onClick?: () => void;
}

export const StatCard = ({ icon, label, value, onClick }: StatCardProps) => (
  <button
    type="button"
    onClick={onClick}
    className="rounded-none border border-slate-200 bg-white p-4 text-left transition hover:border-blue-300 hover:bg-blue-50/40 hover:shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-200"
  >
    <div className="flex items-center justify-between">
      <div className="text-sm text-slate-500">{label}</div>
      <div className="text-slate-400">{icon}</div>
    </div>
    <div className="mt-2 text-2xl font-bold text-slate-900">{value}</div>
  </button>
);

interface FieldProps {
  label: string;
  required?: boolean;
  className?: string;
  children: ReactNode;
}

export const Field = ({
  label,
  required,
  className = '',
  children,
}: FieldProps) => (
  <label className={`block ${className}`}>
    <span className="mb-1.5 block text-sm font-semibold text-slate-700">
      {label}{required ? <span className="text-rose-600"> *</span> : null}
    </span>
    {children}
  </label>
);

interface DetailProps {
  label: string;
  value: string;
  className?: string;
}

export const Detail = ({ label, value, className = '' }: DetailProps) => (
  <div className={className}>
    <div className="mb-1 text-xs font-medium uppercase tracking-wide text-slate-400">{label}</div>
    <div className="whitespace-pre-wrap rounded-none bg-slate-50 px-3 py-2 text-slate-800">{value}</div>
  </div>
);
