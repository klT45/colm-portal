export const adminPageShellClass = 'mx-auto max-w-7xl space-y-6';

export const adminHeaderCardClass = 'rounded-none border border-slate-200 bg-white p-6 shadow-sm';

export const adminHeaderActionsClass =
  'flex flex-wrap items-center justify-end gap-3 sm:gap-2';

export const adminPrimaryButtonClass =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-none bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50';

export const adminSecondaryButtonClass =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-none border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:border-slate-400 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50';

export const adminDangerButtonClass =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-none border border-rose-200 bg-white px-4 py-2.5 text-sm font-medium text-rose-600 transition hover:border-rose-300 hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-50';

export const adminIconButtonClass =
  'inline-flex h-9 w-9 items-center justify-center rounded-none border border-transparent text-slate-400 transition hover:border-slate-200 hover:bg-slate-50 hover:text-slate-700';

export const adminIconDangerButtonClass =
  'inline-flex h-9 w-9 items-center justify-center rounded-none border border-transparent text-slate-400 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600';

export const adminSegmentClass = 'inline-flex rounded-none border border-slate-200 bg-slate-50 p-1';

export const adminSegmentButton = (active: boolean) =>
  `rounded-none px-4 py-2 text-sm font-medium transition ${
    active ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'
  }`;
