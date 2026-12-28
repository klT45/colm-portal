import React from 'react';
import { X } from 'lucide-react';

interface ModalShellProps {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  onClose: () => void;
  closeLabel?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  maxWidthClass?: string;
  overlayClassName?: string;
  panelClassName?: string;
  headerClassName?: string;
  bodyClassName?: string;
  footerClassName?: string;
}

export const ModalShell: React.FC<ModalShellProps> = ({
  title,
  subtitle,
  onClose,
  closeLabel,
  children,
  footer,
  maxWidthClass = 'max-w-lg',
  overlayClassName,
  panelClassName,
  headerClassName,
  bodyClassName,
  footerClassName,
}) => (
  <div className={overlayClassName ?? 'fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4'}>
    <div
      className={`w-full ${maxWidthClass} rounded-none bg-white shadow-xl ${
        panelClassName ?? 'max-h-[90vh] overflow-y-auto'
      }`}
    >
      <div
        className={
          headerClassName ?? 'flex items-center justify-between border-b border-slate-200 p-6'
        }
      >
        <div className="min-w-0">
          <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
          {subtitle ? <p className="mt-0.5 text-sm text-slate-500">{subtitle}</p> : null}
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label={closeLabel}
          className="ml-4 flex-shrink-0 text-slate-400 hover:text-slate-600"
        >
          <X size={20} />
        </button>
      </div>
      <div className={bodyClassName ?? 'space-y-4 p-6'}>{children}</div>
      {footer ? (
        <div
          className={
            footerClassName ?? 'flex justify-end gap-3 border-t border-slate-200 p-6'
          }
        >
          {footer}
        </div>
      ) : null}
    </div>
  </div>
);
