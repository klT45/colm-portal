import React from 'react';

interface ConfirmDialogProps {
  title: string;
  message: string;
  confirmText: string;
  cancelText: string;
  onConfirm: () => void;
  onCancel: () => void;
}

const cancelButtonClass =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-none border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:border-slate-400 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50';
const confirmButtonClass =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-none border border-rose-200 bg-white px-4 py-2.5 text-sm font-medium text-rose-600 transition hover:border-rose-300 hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-50';

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  title,
  message,
  confirmText,
  cancelText,
  onConfirm,
  onCancel,
}) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
    <div className="w-full max-w-sm rounded-none bg-white p-6 shadow-xl">
      <h3 className="mb-2 text-lg font-semibold text-slate-900">{title}</h3>
      <p className="mb-4 text-slate-600">{message}</p>
      <div className="flex justify-end gap-3">
        <button type="button" onClick={onCancel} className={cancelButtonClass}>
          {cancelText}
        </button>
        <button type="button" onClick={onConfirm} className={confirmButtonClass}>
          {confirmText}
        </button>
      </div>
    </div>
  </div>
);
