import type React from 'react';
import { FileText } from 'lucide-react';
import type { DatasetDto } from '../../../services/adminDatasetService';
import type { LanguageCode } from './types';

interface DatasetListPanelProps {
  language: LanguageCode;
  datasets: DatasetDto[];
  selectedDataset: DatasetDto | null;
  onSelectDataset: (dataset: DatasetDto) => void;
}

export const DatasetListPanel: React.FC<DatasetListPanelProps> = ({
  language,
  datasets,
  selectedDataset,
  onSelectDataset,
}) => {
  return (
        <div className="overflow-hidden rounded-none border border-slate-200 bg-white">
          <div className="border-b border-slate-100 bg-slate-50 p-4">
            <h2 className="flex items-center gap-2 font-semibold text-slate-900">
              <FileText className="h-4 w-4" />
              {language === 'cn' ? '数据集列表' : 'Datasets'}
              <span className="ml-auto text-sm font-normal text-slate-500">{datasets.length}</span>
            </h2>
          </div>
          <div className="max-h-[600px] divide-y divide-slate-100 overflow-y-auto">
            {datasets.map((dataset) => (
              <button
                key={dataset.id}
                onClick={() => onSelectDataset(dataset)}
                className={`w-full p-4 text-left transition-colors hover:bg-slate-50 ${
                  selectedDataset?.id === dataset.id ? 'border-l-4 border-blue-600 bg-blue-50' : ''
                }`}
              >
                <p className="truncate font-medium text-slate-900">{dataset.name}</p>
                <p className="mt-1 truncate text-sm text-slate-500">{dataset.description || '-'}</p>
                <div className="mt-2 flex items-center gap-2">
                  <span
                    className={`rounded-none px-2 py-0.5 text-xs ${
                      dataset.accessLevel === 'Public'
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-amber-100 text-amber-700'
                    }`}
                  >
                    {dataset.accessLevel || 'Public'}
                  </span>
                  {dataset.keywords?.slice(0, 2).map((keyword) => (
                    <span
                      key={keyword}
                      className="rounded-none bg-slate-100 px-2 py-0.5 text-xs text-slate-600"
                    >
                      {keyword}
                    </span>
                  ))}
                </div>
              </button>
            ))}
            {datasets.length === 0 && (
              <div className="p-8 text-center text-slate-500">
                {language === 'cn' ? '暂无数据集' : 'No datasets'}
              </div>
            )}
          </div>
        </div>
  );
};
