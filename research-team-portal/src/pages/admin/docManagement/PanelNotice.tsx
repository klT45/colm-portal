import { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle, X } from 'lucide-react';
import { useLanguage } from '../../../contexts/LanguageContext';
import { adminIconButtonClass } from '../adminUi';
import { docLabels, type DocLabel } from './labels';

interface Notice {
  label: DocLabel;
  error: boolean;
}

export function usePanelNotice() {
  const [notice, setNotice] = useState<Notice | null>(null);
  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 3000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  return {
    notice,
    showMessage: (label: DocLabel) => setNotice({ label, error: false }),
    showError: (label: DocLabel) => setNotice({ label, error: true }),
    dismiss: () => setNotice(null),
  };
}

export function PanelNotice({ notice, onDismiss }: { notice: Notice; onDismiss: () => void }) {
  const { language } = useLanguage();
  const Icon = notice.error ? AlertCircle : CheckCircle;
  const colors = notice.error ? 'fixed inset-x-4 top-4 z-[60] mx-auto max-w-lg border-red-200 bg-red-50 text-red-600' : 'border-emerald-200 bg-emerald-50 text-emerald-700';
  return (
    <div role={notice.error ? 'alert' : 'status'} className={`flex items-center gap-2 rounded-none border px-4 py-3 ${colors}`}>
      <Icon size={18} />
      {docLabels[language][notice.label]}
      <button onClick={onDismiss} className={`ml-auto ${adminIconButtonClass}`} aria-label={docLabels[language].close}>
        <X size={16} />
      </button>
    </div>
  );
}
