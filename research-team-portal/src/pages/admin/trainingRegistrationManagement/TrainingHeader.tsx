import type { Dispatch, SetStateAction } from 'react';
import { BookOpen, CalendarDays, CheckCircle, ClipboardList, Download, RefreshCw } from 'lucide-react';
import { AlertDialog } from '../../../components/ui/AlertDialog';
import type { AdminTrainingRegistration } from '../../../services/adminTrainingService';
import {
  adminHeaderActionsClass,
  adminHeaderCardClass,
  adminSecondaryButtonClass,
  adminSegmentButton,
  adminSegmentClass,
} from '../adminUi';
import type { MainTab, ReviewDisplayStatus, TrainingText } from './types';
import { StatCard } from './SharedFields';

interface TrainingCounts {
  courses: number;
  registrations: number;
  pending: number;
  approved: number;
  submissions: number;
}

interface TrainingHeaderProps {
  error: string | null;
  success: string | null;
  language: 'cn' | 'en';
  isLoading: boolean;
  isExporting: boolean;
  registrations: AdminTrainingRegistration[];
  text: TrainingText;
  counts: TrainingCounts;
  reviewLabels: Record<ReviewDisplayStatus, string>;
  tab: MainTab;
  loadAll: (nextSelectedCourseId?: number | null) => Promise<void>;
  handleExportRegistrations: () => Promise<void>;
  setError: Dispatch<SetStateAction<string | null>>;
  setSuccess: Dispatch<SetStateAction<string | null>>;
  openTab: (nextTab: MainTab) => void;
  setStatusFilter: Dispatch<SetStateAction<'all' | ReviewDisplayStatus>>;
}

export const TrainingHeader = ({
  error,
  success,
  language,
  isLoading,
  isExporting,
  registrations,
  text,
  counts,
  reviewLabels,
  tab,
  loadAll,
  handleExportRegistrations,
  setError,
  setSuccess,
  openTab,
  setStatusFilter,
}: TrainingHeaderProps) => (
  <>
      <div className={adminHeaderCardClass}>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-none bg-blue-100">
              <BookOpen className="h-6 w-6 text-blue-700" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">{text.title}</h1>
              <p className="text-sm text-slate-500">{text.desc}</p>
            </div>
          </div>
          <div className={adminHeaderActionsClass}>
            <button onClick={() => loadAll()} className={adminSecondaryButtonClass} disabled={isLoading}>
              <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
              {text.refresh}
            </button>
            <button
              onClick={handleExportRegistrations}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-none bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
              disabled={!registrations.length || isExporting}
            >
              <Download className={`h-4 w-4 ${isExporting ? 'animate-pulse' : ''}`} />
              {isExporting ? (language === 'cn' ? '正在导出...' : 'Exporting...') : text.export}
            </button>
          </div>
        </div>
      </div>

      {/* 弹窗提示 */}
      {error && (
        <AlertDialog
          type="error"
          message={error}
          onClose={() => setError(null)}
        />
      )}
      {success && (
        <AlertDialog
          type="success"
          message={success}
          onClose={() => setSuccess(null)}
        />
      )}

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          icon={<BookOpen className="h-5 w-5" />}
          label={text.courses}
          value={counts.courses}
          onClick={() => openTab('courses')}
        />
        <StatCard
          icon={<ClipboardList className="h-5 w-5" />}
          label={text.registrations}
          value={counts.registrations}
          onClick={() => { setStatusFilter('all'); openTab('registrations'); }}
        />
        <StatCard
          icon={<CalendarDays className="h-5 w-5" />}
          label={text.pending}
          value={counts.pending}
          onClick={() => { setStatusFilter('1'); openTab('registrations'); }}
        />
        <StatCard
          icon={<CheckCircle className="h-5 w-5" />}
          label={reviewLabels['2']}
          value={counts.approved}
          onClick={() => { setStatusFilter('2'); openTab('registrations'); }}
        />
      </div>

      <div className={adminSegmentClass}>
        <button onClick={() => openTab('courses')} className={adminSegmentButton(tab === 'courses')}>
          {text.courses}
        </button>
        <button onClick={() => openTab('registrations')} className={adminSegmentButton(tab === 'registrations')}>
          {text.registrations}
        </button>
        <button onClick={() => openTab('submissions')} className={adminSegmentButton(tab === 'submissions')}>
          {text.submissions}
        </button>
      </div>
  </>
);
