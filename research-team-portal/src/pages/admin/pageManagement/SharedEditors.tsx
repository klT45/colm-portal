import React, { useRef, useState } from 'react';
import { FileUp, ImagePlus, Loader2, Plus, Trash2 } from 'lucide-react';
import { useLanguage } from '../../../contexts/LanguageContext';
import { RoutePath } from '../../../types';
import { adminMediaService, UploadedMedia } from '../../../services/adminMediaService';
import { resolveMediaUrl } from '../../../services/mediaUrl';
import { routeOptions } from './config';

export const TextListEditor = ({
  title,
  items,
  onChange,
  addLabel,
}: {
  title: string;
  items: string[];
  onChange: (items: string[]) => void;
  addLabel: string;
}) => {
  const updateItem = (index: number, value: string) => {
    const next = [...items];
    next[index] = value;
    onChange(next);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
        <button
          type="button"
          onClick={() => onChange([...items, ''])}
          className="inline-flex items-center gap-2 rounded-none border border-slate-300 px-3 py-2 text-sm text-slate-700 transition hover:bg-slate-50"
        >
          <Plus className="h-4 w-4" />
          {addLabel}
        </button>
      </div>

      {items.map((item, index) => (
        <div key={`${title}-${index}`} className="flex gap-2">
          <input
            value={item}
            onChange={(e) => updateItem(index, e.target.value)}
            className="flex-1 rounded-none border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
          />
          <button
            type="button"
            onClick={() => onChange(items.filter((_, itemIndex) => itemIndex !== index))}
            className="inline-flex items-center justify-center rounded-none border border-rose-200 px-3 text-rose-600 transition hover:bg-rose-50"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  );
};

export const ContentListEditor = <T extends Record<string, any>>({
  title,
  items,
  onChange,
  createItem,
  fields,
  addLabel,
  imageUploadScope,
}: {
  title: string;
  items: T[];
  onChange: (items: T[]) => void;
  createItem: () => T;
  fields: Array<{ key: keyof T; label: string; type?: 'textarea' | 'tags' | 'route' | 'image' }>;
  addLabel: string;
  imageUploadScope?: string;
}) => {
  const updateItem = (index: number, key: keyof T, value: any) => {
    const next = [...items];
    next[index] = { ...next[index], [key]: value };
    onChange(next);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-semibold text-slate-900">{title}</h3>
        <button
          type="button"
          onClick={() => onChange([...items, createItem()])}
          className="inline-flex items-center gap-2 rounded-none border border-slate-300 px-3 py-2 text-sm text-slate-700 transition hover:bg-slate-50"
        >
          <Plus className="h-4 w-4" />
          {addLabel}
        </button>
      </div>

      {items.map((item, index) => (
        <div key={`${title}-${index}`} className="rounded-none border border-slate-200 bg-slate-50 p-4">
          <div className="mb-3 flex items-center justify-between">
            <div className="text-sm font-medium text-slate-700">
              {title} #{index + 1}
            </div>
            <button
              type="button"
              onClick={() => onChange(items.filter((_, itemIndex) => itemIndex !== index))}
              className="inline-flex items-center gap-1 rounded-none px-2 py-1 text-sm text-rose-600 transition hover:bg-rose-50"
            >
              <Trash2 className="h-4 w-4" />
              Delete
            </button>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            {fields.map((field) => (
              <label key={String(field.key)} className={`flex flex-col gap-1 ${field.type === 'textarea' ? 'md:col-span-2' : ''}`}>
                <span className="text-xs font-medium uppercase tracking-[0.08em] text-slate-500">{field.label}</span>
                {field.type === 'textarea' ? (
                  <textarea
                    value={item[field.key] || ''}
                    onChange={(e) => updateItem(index, field.key, e.target.value)}
                    rows={3}
                    className="rounded-none border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                  />
                ) : field.type === 'tags' ? (
                  <input
                    value={Array.isArray(item[field.key]) ? item[field.key].join(', ') : ''}
                    onChange={(e) =>
                      updateItem(
                        index,
                        field.key,
                        e.target.value
                          .split(',')
                          .map((tag) => tag.trim())
                          .filter(Boolean)
                      )
                    }
                    className="rounded-none border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                  />
                ) : field.type === 'route' ? (
                  <select
                    value={item[field.key] || RoutePath.HOME}
                    onChange={(e) => updateItem(index, field.key, e.target.value)}
                    className="rounded-none border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                  >
                    {routeOptions.map((route) => (
                      <option key={route} value={route}>
                        {route}
                      </option>
                    ))}
                  </select>
                ) : field.type === 'image' ? (
                  <ImageUploadField
                    value={item[field.key] || ''}
                    onChange={(value) => updateItem(index, field.key, value)}
                    uploadScope={imageUploadScope}
                  />
                ) : (
                  <input
                    value={item[field.key] || ''}
                    onChange={(e) => updateItem(index, field.key, e.target.value)}
                    className="rounded-none border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                  />
                )}
              </label>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

export const ImageUploadField: React.FC<{
  value: string;
  onChange: (value: string) => void;
  uploadScope?: string;
}> = ({ value, onChange, uploadScope = 'page-content' }) => {
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const uploaded = await adminMediaService.uploadPageImage(file, uploadScope);
      onChange(uploaded.relativePath || uploaded.url);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to upload image.';
      window.alert(message);
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <input
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          className="flex-1 rounded-none border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
        />
        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/jpg,image/webp,image/gif"
          className="hidden"
          onChange={handleFileChange}
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploading}
          className="inline-flex items-center gap-2 rounded-none border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isUploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />}
          {isUploading ? 'Uploading' : 'Upload'}
        </button>
      </div>

      {value ? (
        <div className="overflow-hidden rounded-none border border-slate-200 bg-slate-100">
          <img
            src={resolveMediaUrl(value)}
            alt="Uploaded preview"
            className="h-28 w-full object-cover"
            loading="lazy"
          />
        </div>
      ) : null}
    </div>
  );
};

export const FileUploadField: React.FC<{
  value: string;
  onChange: (value: string, uploaded?: UploadedMedia) => void;
  uploadScope?: string;
  accept?: string;
  placeholder?: string;
}> = ({
  value,
  onChange,
  uploadScope = 'admin-files',
  accept = '.pdf,.ppt,.pptx,.doc,.docx,.xls,.xlsx,.zip,.rar,.7z,.tar,.gz,.exe,.msi,.nc,.csv,.txt,.json',
  placeholder,
}) => {
  const { t } = useLanguage();
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const uploaded = await adminMediaService.uploadFile(file, uploadScope);
      onChange(uploaded.relativePath || uploaded.url, uploaded);
    } catch (error) {
      const message = error instanceof Error ? error.message : t('management.uploadFailed');
      window.alert(message);
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <input
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="min-w-0 flex-1 rounded-none border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
        />
        <input
          ref={fileInputRef}
          type="file"
          accept={accept}
          className="hidden"
          onChange={handleFileChange}
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploading}
          className="inline-flex items-center gap-2 rounded-none border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isUploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileUp className="h-4 w-4" />}
          {t(isUploading ? 'management.uploading' : 'management.upload')}
        </button>
      </div>
      {value ? (
        <div className="rounded-none border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-600 break-all">
          {value}
        </div>
      ) : null}
    </div>
  );
};
