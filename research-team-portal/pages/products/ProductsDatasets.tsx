import React, { useEffect, useMemo, useState } from 'react';
import { ProductItem } from '../../types';
import { ProductCard } from './ProductCard';
import { DatasetDetail } from './DatasetDetail';
import { DatasetDownload } from './DatasetDownload';
import { useAuth } from '../../contexts/AuthContext';
import { apiService } from '../../services/apiService';
import { ChevronDown, ExternalLink } from 'lucide-react';

interface ProductsDatasetsProps {
  products: ProductItem[];
  t: (key: string) => string;
  language: 'en' | 'cn';
  category: string;
  onBackToCategories: () => void;
}

type AccordionKey = 'variables' | 'years';

type VariableOption = {
  name: string;
  description: string;
};

const describeVariable = (name: string, language: 'en' | 'cn'): string => {
  const n = name.toLowerCase();
  if (n.includes('soil') && (n.includes('water') || n.includes('moisture') || n.includes('swvl'))) {
    return language === 'cn' ? '土壤体积含水量 / 土壤湿度相关变量' : 'Volumetric soil water content / soil moisture related variable';
  }
  if (n.includes('temperature') || n.endsWith('_t')) {
    return language === 'cn' ? '温度相关变量' : 'Temperature related variable';
  }
  if (n.includes('precip') || n.includes('rain')) {
    return language === 'cn' ? '降水相关变量' : 'Precipitation related variable';
  }
  if (n.includes('flux') || n.includes('heat')) {
    return language === 'cn' ? '通量/热通量相关变量' : 'Flux / heat flux related variable';
  }
  return language === 'cn' ? '科研数据变量' : 'Scientific data variable';
};

const toggleNumber = (prev: number[], value: number): number[] =>
  prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value];

const toggleString = (prev: string[], value: string): string[] =>
  prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value];

const toSet = <T,>(arr: T[]) => new Set(arr);

export const ProductsDatasets: React.FC<ProductsDatasetsProps> = ({
  products,
  t,
  language,
  category,
  onBackToCategories,
}) => {
  const { isInternal } = useAuth();
  const [selectedDatasetId, setSelectedDatasetId] = useState<string | null>(null);
  const [datasetView, setDatasetView] = useState<'detail' | 'download'>('detail');
  const [error, setError] = useState<string>('');

  const [open, setOpen] = useState<Record<AccordionKey, boolean>>({
    variables: true,
    years: true,
  });

  const [selectedVariables, setSelectedVariables] = useState<string[]>([]);
  const [selectedYears, setSelectedYears] = useState<number[]>([]);

  const [appliedVariables, setAppliedVariables] = useState<string[]>([]);
  const [appliedYears, setAppliedYears] = useState<number[]>([]);

  const [variableOptions, setVariableOptions] = useState<VariableOption[]>([]);
  const [datasetVariablesById, setDatasetVariablesById] = useState<Record<string, string[]>>({});

  const onOpenVisualization = () => {
    window.open('/soil/', '_blank', 'noopener,noreferrer');
  };

  useEffect(() => {
    setSelectedVariables([]);
    setSelectedYears([]);

    setAppliedVariables([]);
    setAppliedYears([]);
  }, [language]);

  const datasetProducts = useMemo(() => {
    const all = products.filter((p: ProductItem) => p.type === 'Dataset' && p.datasetMeta);

    // 2) internal datasets are treated as Restricted and should not show for guests/normal users
    const canSeeRestricted = isInternal();
    let list = all.filter((p) => p.accessLevel === 'Public' || canSeeRestricted);

    // 1) category selection
    if (category && category !== 'all') {
      list = list.filter((p) => (p.datasetMeta?.regions ?? []).includes(category));
    }

    return list;
  }, [products, category, isInternal]);

  const yearOptions = useMemo(() => {
    const set = new Set<number>();
    for (const p of datasetProducts) {
      const meta = p.datasetMeta;
      if (!meta) continue;
      for (let y = meta.startYear; y <= meta.endYear; y += 1) set.add(y);
    }
    return Array.from(set).sort((a, b) => b - a);
  }, [datasetProducts]);

  useEffect(() => {
    let cancelled = false;

    const run = async () => {
      try {
        const details = await Promise.all(datasetProducts.map((p) => apiService.getDatasetDetail(p.id, language)));
        if (cancelled) return;

        const vars = new Set<string>();
        const byId: Record<string, string[]> = {};
        for (const d of details) {
          if (d?.id) byId[d.id] = d.variables ?? [];
          for (const v of d?.variables ?? []) vars.add(v);
        }

        const sorted = Array.from(vars).sort((a, b) => b.localeCompare(a));
        setVariableOptions(sorted.map((name) => ({ name, description: describeVariable(name, language) })));
        setDatasetVariablesById(byId);
      } catch {
        if (!cancelled) {
          setVariableOptions([]);
          setDatasetVariablesById({});
        }
      }
    };

    run();
    return () => {
      cancelled = true;
    };
  }, [datasetProducts, language]);

  const onClearSelection = () => {
    setError('');
    setSelectedVariables([]);
    setSelectedYears([]);

    setAppliedVariables([]);
    setAppliedYears([]);
  };

  const onConfirmSelection = () => {
    setError('');

    setAppliedVariables(selectedVariables);
    setAppliedYears(selectedYears);
  };

  const onToggleOpen = (key: AccordionKey) => {
    setOpen((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const onOpenDetail = (product: ProductItem) => {
    setError('');

    setSelectedDatasetId(product.id);
    setDatasetView('detail');
  };

  const filteredProducts = useMemo((): ProductItem[] => {
    let list = datasetProducts;

    if (appliedYears.length > 0) {
      list = list.filter((p) => {
        const meta = p.datasetMeta;
        if (!meta) return false;
        return appliedYears.some((y) => y >= meta.startYear && y <= meta.endYear);
      });
    }

    if (appliedVariables.length > 0) {
      const set = toSet(appliedVariables);
      list = list.filter((p) => {
        const vars = datasetVariablesById[p.id] ?? [];
        return vars.some((v) => set.has(v));
      });
    }

    return list;
  }, [appliedVariables, appliedYears, datasetProducts, datasetVariablesById]);

  // 如果选中了某个数据集，显示详情页
  if (selectedDatasetId) {
    if (datasetView === 'download') {
      return (
        <DatasetDownload
          datasetId={selectedDatasetId}
          language={language}
          t={t}
          onBack={() => setDatasetView('detail')}
        />
      );
    }
    return (
      <DatasetDetail
        datasetId={selectedDatasetId}
        language={language}
        t={t}
        onBack={() => setSelectedDatasetId(null)}
        onGoDownload={() => setDatasetView('download')}
      />
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      {error && (
        <div className="lg:col-span-12 mb-2 p-3 bg-amber-50 border border-amber-200 rounded-none text-amber-800 text-sm">
          {error}
        </div>
      )}

      <div className="lg:col-span-12 -mb-3">
        <button
          type="button"
          onClick={onBackToCategories}
          className="text-sm text-blue-600 hover:underline"
        >
          {language === 'cn' ? '返回分类' : 'Back to categories'}
        </button>
      </div>
      <div className="lg:col-span-4">
        <div className="bg-white border border-slate-200 rounded-none overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200">
            <div className="text-sm font-semibold text-slate-900">{t('products.filters.title')}</div>
            <div className="text-xs text-slate-500 mt-1">{t('products.select.hint')}</div>
          </div>
          <div className="border-b border-slate-200">
            <button
              type="button"
              onClick={() => onToggleOpen('variables')}
              className="w-full px-5 py-3 flex items-center justify-between text-left hover:bg-slate-50"
              aria-expanded={open.variables}
            >
              <div className="text-sm font-medium text-slate-900">{t('products.select.variables')}</div>
              <div className="flex items-center gap-2 text-xs text-slate-600">
                <span>
                  {t('products.select.selected')}: {selectedVariables.length}
                </span>
                <ChevronDown className={`w-4 h-4 transition-transform ${open.variables ? 'rotate-180' : ''}`} />
              </div>
            </button>
            {open.variables && (
              <div className="px-5 pb-4">
                <div className="space-y-2 max-h-64 overflow-auto pr-1">
                  {variableOptions.length === 0 ? (
                    <div className="text-xs text-slate-500">-</div>
                  ) : (
                    variableOptions.map((v) => (
                      <label key={v.name} className="flex items-start gap-3 py-1">
                        <input
                          type="checkbox"
                          checked={selectedVariables.includes(v.name)}
                          onChange={() => setSelectedVariables((prev) => toggleString(prev, v.name))}
                          className="mt-1"
                        />
                        <div className="min-w-0">
                          <div className="text-sm text-slate-900 leading-5">{v.name}</div>
                          <div className="text-xs text-slate-500">{v.description}</div>
                        </div>
                      </label>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
          <div className="border-b border-slate-200">
            <button
              type="button"
              onClick={() => onToggleOpen('years')}
              className="w-full px-5 py-3 flex items-center justify-between text-left hover:bg-slate-50"
              aria-expanded={open.years}
            >
              <div className="text-sm font-medium text-slate-900">{t('products.select.years')}</div>
              <div className="flex items-center gap-2 text-xs text-slate-600">
                <span>
                  {t('products.select.selected')}: {selectedYears.length}
                </span>
                <ChevronDown className={`w-4 h-4 transition-transform ${open.years ? 'rotate-180' : ''}`} />
              </div>
            </button>
            {open.years && (
              <div className="px-5 pb-4">
                <div className="grid grid-cols-2 gap-x-6 gap-y-2 max-h-64 overflow-auto pr-1">
                  {yearOptions.map((y) => (
                    <label key={y} className="flex items-center gap-3 py-0.5">
                      <input
                        type="checkbox"
                        checked={selectedYears.includes(y)}
                        onChange={() => setSelectedYears((prev) => toggleNumber(prev, y))}
                      />
                      <span className="text-sm text-slate-800">{y}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      <div className="lg:col-span-8 space-y-6">
        <div className="bg-white border border-slate-200 rounded-none p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="text-sm font-semibold text-slate-900">{t('products.select.confirm')}</div>
              <div className="text-xs text-slate-500 mt-1">
                {t('products.select.selected')}: {appliedVariables.length} / {appliedYears.length}
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={onOpenVisualization}
                className="text-sm px-3 py-1.5 rounded-none border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors inline-flex items-center"
                type="button"
              >
                <ExternalLink className="w-4 h-4 mr-2" />
                {t('products.visualize')}
              </button>
              <button
                onClick={onClearSelection}
                className="text-sm text-slate-600 hover:text-slate-900 transition-colors"
                type="button"
              >
                {t('products.filters.clear')}
              </button>
              <button
                onClick={onConfirmSelection}
                className="text-sm bg-blue-600 text-white px-3 py-1.5 rounded-none hover:bg-blue-700 transition-colors"
                type="button"
              >
                {t('products.filters.apply')}
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredProducts.map((product) => (
            <div key={product.id} onClick={() => onOpenDetail(product)} className="cursor-pointer">
              <ProductCard product={product} t={t} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
