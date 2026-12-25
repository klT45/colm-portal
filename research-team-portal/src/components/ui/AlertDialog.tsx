import React, { useEffect } from 'react';
import { AlertCircle, CheckCircle, X } from 'lucide-react';

interface AlertDialogProps {
  type: 'success' | 'error';
  title?: string;
  message: string;
  onClose: () => void;
  autoClose?: number; // 自动关闭时间（毫秒），0 表示不自动关闭
  actionLabel?: string;
  onAction?: () => void;
}

export const AlertDialog: React.FC<AlertDialogProps> = ({
  type,
  title,
  message,
  onClose,
  autoClose = 3000,
  actionLabel,
  onAction,
}) => {
  useEffect(() => {
    if (autoClose > 0) {
      const timer = setTimeout(onClose, autoClose);
      return () => clearTimeout(timer);
    }
  }, [autoClose, onClose]);

  const isSuccess = type === 'success';

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-sm rounded-none bg-white shadow-2xl animate-in fade-in zoom-in duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute right-3 top-3 rounded-none p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
          aria-label="Close"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="p-6">
          <div className="flex items-start gap-4">
            <div
              className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-none ${
                isSuccess ? 'bg-emerald-50' : 'bg-rose-50'
              }`}
            >
              {isSuccess ? (
                <CheckCircle className="h-5 w-5 text-emerald-600" strokeWidth={2.5} />
              ) : (
                <AlertCircle className="h-5 w-5 text-rose-600" strokeWidth={2.5} />
              )}
            </div>

            <div className="flex-1 min-w-0">
              {title && (
                <h3 className="text-base font-semibold text-slate-900 mb-1">
                  {title}
                </h3>
              )}
              <p className="text-sm text-slate-600 leading-relaxed">{message}</p>
            </div>
          </div>

          {(actionLabel || autoClose > 0) && (
            <div className="mt-4 pt-3 border-t border-slate-100 space-y-2">
              {actionLabel && onAction ? (
                <button
                  type="button"
                  onClick={onAction}
                  className={`w-full rounded-none px-4 py-2 text-sm font-semibold text-white transition ${
                    isSuccess ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-rose-600 hover:bg-rose-700'
                  }`}
                >
                  {actionLabel}
                </button>
              ) : null}
              {autoClose > 0 && (
                <p className="text-xs text-slate-400 text-center">
                  {Math.ceil(autoClose / 1000)} 秒后自动关闭
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
