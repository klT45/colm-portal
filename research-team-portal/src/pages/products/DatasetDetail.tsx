import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { DatasetDetail as DatasetDetailType } from '../../types';
import { RoutePath } from '../../types';
import { apiService } from '../../services/apiService';
import { ArrowLeft, Download, Calendar, MapPin, Database, CheckCircle, ExternalLink } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { buildDatasetVisualizationUrl } from '../../services/visualizationUrl';
import { resolveMediaUrl } from '../../services/mediaUrl';

const filenameFromUrl = (url: string): string => {
  const withoutQuery = url.split('?')[0] ?? url;
  const last = withoutQuery.split('/').filter(Boolean).pop();
  return last ? decodeURIComponent(last) : 'download';
};

const triggerDownload = (url: string, filename?: string) => {
  const a = document.createElement('a');
  a.href = encodeURI(url);
  a.download = filename ?? filenameFromUrl(url);
  a.rel = 'noopener noreferrer';
  document.body.appendChild(a);
  a.click();
  a.remove();
};

interface DatasetDetailProps {
  datasetId: string;
  language: 'en' | 'cn';
  t: (key: string) => string;
  onBack: () => void;
  onGoDownload?: () => void;
}

export const DatasetDetail: React.FC<DatasetDetailProps> = ({ datasetId, language, t, onBack, onGoDownload }) => {
  const navigate = useNavigate();
  const [dataset, setDataset] = useState<DatasetDetailType | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const { isAuthenticated, isInternal } = useAuth();
  const [showLoginHint, setShowLoginHint] = useState(false);

  const onPreviewOpen = () => {
    if (!previewImageSrc) return;
    setPreviewOpen(true);
  };

  const onVisualize = () => {
    if (!dataset?.visualizationUrl) return;
    window.open(buildDatasetVisualizationUrl(dataset.visualizationUrl, dataset.id), '_blank', 'noopener,noreferrer');
  };

  const onRequestDownload = () => {
    if (!dataset?.downloadUrl) return;
    if (!isAuthenticated) {
      setShowLoginHint(true);
      return;
    }
    if (onGoDownload) {
      onGoDownload();
      return;
    }
    triggerDownload(dataset.downloadUrl);
  };

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setLoadError(false);
    apiService.getDatasetDetail(datasetId, language).then((data) => {
      if (cancelled) return;
      setDataset(data);
      setLoading(false);
    }).catch((err) => {
      if (cancelled) return;
      console.error('Failed to fetch dataset detail:', err);
      setDataset(null);
      setLoadError(true);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [datasetId, language]);

  useEffect(() => {
    if (!previewOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPreviewOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [previewOpen]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (loadError || !dataset) {
    return (
      <div className="text-center py-20">
        {loadError ? (
          <div className="mx-auto max-w-md rounded-none border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-700">
            {language === 'cn' ? '数据加载失败，请稍后重试。' : 'Failed to load data. Please try again later.'}
          </div>
        ) : (
          <p className="text-slate-600">{t('dataset.notFound')}</p>
        )}
        <button onClick={onBack} className="mt-4 text-blue-600 hover:underline">
          {t('dataset.back')}
        </button>
      </div>
    );
  }

  const imageSrc = resolveMediaUrl(dataset.imageUrl);
  const introImageSrc = resolveMediaUrl(dataset.introImageUrl);
  const previewImageSrc = resolveMediaUrl(dataset.previewImageUrl || dataset.previewDownloadUrl);

  return (
    <div className="max-w-5xl mx-auto">
      {/* Back Button */}
      <button
        onClick={onBack}
        className="flex items-center text-slate-600 hover:text-blue-600 mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4 mr-2" />
        {t('dataset.back')}
      </button>

      {/* Hero Image */}
      <div className="relative rounded-none overflow-hidden mb-8">
        <img
          src={imageSrc}
          alt={dataset.name}
          className="w-full h-64 object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-6">
          <div className="flex items-center gap-2 mb-2">
            <span className="px-2 py-1 rounded-none text-xs font-medium bg-blue-500 text-white">
              v{dataset.version}
            </span>
          </div>
          <h1 className="text-2xl md:text-3xl font-bold text-white">{dataset.name}</h1>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-8">
          {/* Description */}
          <section>
            <h2 className="text-xl font-semibold text-slate-900 mb-4">{t('dataset.overview')}</h2>
            {introImageSrc && (
              <div className="mb-4 rounded-none overflow-hidden border border-slate-200 bg-slate-50">
                <img
                  src={introImageSrc}
                  alt={dataset.name}
                  className="w-full h-56 object-cover"
                  loading="lazy"
                />
              </div>
            )}
            <p className="text-slate-600 leading-relaxed whitespace-pre-line">{dataset.longDescription}</p>
          </section>

          {/* Features */}
          <section>
            <h2 className="text-xl font-semibold text-slate-900 mb-4">{t('dataset.features')}</h2>
            <ul className="space-y-2">
              {dataset.features.map((feature, index) => (
                <li key={index} className="flex items-start">
                  <CheckCircle className="w-5 h-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                  <span className="text-slate-600">{feature}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Variables */}
          <section>
            <h2 className="text-xl font-semibold text-slate-900 mb-4">{t('dataset.variables')}</h2>
            <div className="flex flex-wrap gap-2">
              {dataset.variables.map((variable, index) => (
                <span
                  key={index}
                  className="px-3 py-1.5 bg-slate-100 text-slate-700 rounded-none text-sm"
                >
                  {variable}
                </span>
              ))}
            </div>
          </section>

          {/* Citation */}
          <section>
            <h2 className="text-xl font-semibold text-slate-900 mb-4">{t('dataset.citation')}</h2>
            <div className="bg-slate-50 border border-slate-200 rounded-none p-4">
              <code className="text-sm text-slate-700 break-all">{dataset.citation}</code>
            </div>
          </section>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Quick Info Card */}
          <div className="bg-white border border-slate-200 rounded-none p-5 space-y-4">
            <h3 className="font-semibold text-slate-900">{t('dataset.quickInfo')}</h3>

            <div className="space-y-3 text-sm">
              <div className="flex items-start">
                <Calendar className="w-4 h-4 text-slate-400 mr-3 mt-0.5" />
                <div>
                  <div className="text-slate-500">{t('dataset.timePeriod')}</div>
                  <div className="text-slate-900">{dataset.meta.startYear} - {dataset.meta.endYear}</div>
                </div>
              </div>

              <div className="flex items-start">
                <MapPin className="w-4 h-4 text-slate-400 mr-3 mt-0.5" />
                <div>
                  <div className="text-slate-500">{t('dataset.coverage')}</div>
                  <div className="text-slate-900">{dataset.meta.regions.join(', ')}</div>
                </div>
              </div>

              <div className="flex items-start">
                <Database className="w-4 h-4 text-slate-400 mr-3 mt-0.5" />
                <div>
                  <div className="text-slate-500">{t('dataset.resolution')}</div>
                  <div className="text-slate-900">{dataset.resolution}</div>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">{t('dataset.format')}</span>
                <span className="text-slate-900">{dataset.format}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">{t('dataset.updateFreq')}</span>
                <span className="text-slate-900">{dataset.updateFrequency}</span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="space-y-3">
            {showLoginHint && !isAuthenticated && (
              <div className="rounded-none border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                <div className="font-semibold">
                  {language === 'cn' ? '下载需要登录' : 'Login required to download'}
                </div>
                <div className="mt-1 text-amber-800">
                  {language === 'cn'
                    ? '你可以先浏览详情内容，点击下方按钮登录后再下载。'
                    : 'You can browse details first. Please login and try downloading again.'}
                </div>
                <div className="mt-3">
                  <button
                    type="button"
                    onClick={() => navigate(RoutePath.LOGIN, { replace: false })}
                    className="inline-flex items-center justify-center px-3 py-1.5 rounded-none bg-amber-600 text-white hover:bg-amber-700"
                  >
                    {language === 'cn' ? '去登录' : 'Go to login'}
                  </button>
                </div>
              </div>
            )}
            {(dataset.downloadUrl || previewImageSrc) && (dataset.accessLevel === 'Public' || isInternal()) && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={onRequestDownload}
                  disabled={!dataset.downloadUrl}
                  className="flex items-center justify-center w-full px-4 py-3 bg-blue-600 text-white rounded-none hover:bg-blue-700 disabled:bg-blue-300 transition-colors font-medium"
                >
                  <Download className="w-4 h-4 mr-2" />
                  {t('products.download')}
                </button>
                <button
                  type="button"
                  onClick={onPreviewOpen}
                  disabled={!previewImageSrc}
                  className="flex items-center justify-center w-full px-4 py-3 border border-slate-300 text-slate-700 rounded-none hover:bg-slate-50 disabled:bg-slate-100 disabled:text-slate-400 disabled:border-slate-200 transition-colors font-medium"
                >
                  <ExternalLink className="w-4 h-4 mr-2" />
                  {t('products.previewDownload') || (language === 'cn' ? '数据集预览' : 'Dataset preview')}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {previewOpen && previewImageSrc && (
        <div
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setPreviewOpen(false)}
        >
          <div
            className="w-full max-w-5xl bg-white rounded-none shadow-xl border border-slate-200 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200">
              <div className="text-sm font-semibold text-slate-900">{t('products.previewDownload')}</div>
              <button
                type="button"
                onClick={() => setPreviewOpen(false)}
                className="text-sm text-slate-600 hover:text-slate-900 transition-colors"
              >
                Close
              </button>
            </div>
            <div className="p-4">
              <div className="rounded-none overflow-hidden border border-slate-200 bg-slate-50">
                <img
                  src={previewImageSrc}
                  alt={dataset.name}
                  className="w-full h-auto"
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
