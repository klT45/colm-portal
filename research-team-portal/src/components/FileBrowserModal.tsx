import React, { useCallback, useEffect, useState } from 'react';
import {
  adminFileBrowserService,
  FileBrowserEntry,
  FileBrowserRoot,
} from '../services/adminFileBrowserService';
import {
  AlertCircle,
  Check,
  ChevronRight,
  File,
  Folder,
  FolderOpen,
  Home,
  Loader2,
  X,
} from 'lucide-react';

interface FileBrowserModalProps {
  /** 弹窗标题 */
  title?: string;
  /** 关闭弹窗 */
  onClose: () => void;
  /** 选中文件时回调，参数为 downloadUrl（可直接写入数据库的值） */
  onSelect: (downloadUrl: string, fileName: string) => void;
  /** 限定只显示某个 root，不传则显示全部 */
  defaultRoot?: string;
}

const formatSize = (bytes: number | null): string => {
  if (bytes === null) return '-';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  return `${(bytes / 1024 / 1024 / 1024).toFixed(2)} GB`;
};

const formatDate = (ts: number): string => {
  if (!ts) return '-';
  return new Date(ts).toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const FileBrowserModal: React.FC<FileBrowserModalProps> = ({
  title = '选择文件',
  onClose,
  onSelect,
  defaultRoot,
}) => {
  const [roots, setRoots] = useState<FileBrowserRoot[]>([]);
  const [currentRoot, setCurrentRoot] = useState<string>(defaultRoot ?? '');
  const [currentPath, setCurrentPath] = useState('');
  const [entries, setEntries] = useState<FileBrowserEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<FileBrowserEntry | null>(null);

  // 加载可用根目录
  useEffect(() => {
    adminFileBrowserService.listRoots().then((data) => {
      setRoots(data);
      if (!defaultRoot && data.length > 0) {
        setCurrentRoot(data[0].name);
      }
    }).catch(() => {
      setError('无法加载目录列表');
    });
  }, [defaultRoot]);

  // 每次 root 或 path 变化时浏览目录
  const browse = useCallback(async (root: string, path: string) => {
    if (!root) return;
    setLoading(true);
    setError(null);
    setSelected(null);
    try {
      const result = await adminFileBrowserService.browse(root, path);
      setEntries(result.entries);
    } catch (err: any) {
      setError(err?.message ?? '加载目录失败');
      setEntries([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (currentRoot) {
      browse(currentRoot, currentPath);
    }
  }, [currentRoot, currentPath, browse]);

  // 进入子目录
  const enterDir = (entry: FileBrowserEntry) => {
    setCurrentPath(entry.relativePath);
  };

  // 面包屑：从 currentPath 生成层级列表
  const breadcrumbs = currentPath
    ? currentPath.split('/').reduce<{ label: string; path: string }[]>((acc, segment, idx, arr) => {
        const path = arr.slice(0, idx + 1).join('/');
        acc.push({ label: segment, path });
        return acc;
      }, [])
    : [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="flex h-[80vh] w-full max-w-3xl flex-col overflow-hidden rounded-none bg-white shadow-2xl">

        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-none p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Root selector */}
        {roots.length > 1 && (
          <div className="flex items-center gap-2 border-b border-slate-100 bg-slate-50 px-5 py-2">
            <span className="text-xs font-medium text-slate-500">目录：</span>
            {roots.map((r) => (
              <button
                key={r.name}
                type="button"
                onClick={() => { setCurrentRoot(r.name); setCurrentPath(''); }}
                className={`rounded-none px-3 py-1 text-xs font-medium transition ${
                  currentRoot === r.name
                    ? 'bg-blue-100 text-blue-700'
                    : r.exists
                    ? 'text-slate-600 hover:bg-slate-200'
                    : 'cursor-not-allowed text-slate-300'
                }`}
                disabled={!r.exists}
                title={r.exists ? r.name : `${r.name}（目录不存在）`}
              >
                {r.name}
              </button>
            ))}
          </div>
        )}

        {/* Breadcrumb */}
        <div className="flex items-center gap-1 overflow-x-auto border-b border-slate-100 px-5 py-2 text-sm">
          <button
            type="button"
            onClick={() => setCurrentPath('')}
            className="flex items-center gap-1 rounded-none px-1 py-0.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
          >
            <Home className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{currentRoot}</span>
          </button>
          {breadcrumbs.map((crumb) => (
            <React.Fragment key={crumb.path}>
              <ChevronRight className="h-3.5 w-3.5 flex-shrink-0 text-slate-300" />
              <button
                type="button"
                onClick={() => setCurrentPath(crumb.path)}
                className="rounded-none px-1 py-0.5 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
              >
                {crumb.label}
              </button>
            </React.Fragment>
          ))}
        </div>

        {/* File list */}
        <div className="min-h-0 flex-1 overflow-y-auto">
          {error && (
            <div className="flex items-center gap-2 border-b border-rose-100 bg-rose-50 px-5 py-3 text-sm text-rose-700">
              <AlertCircle className="h-4 w-4 flex-shrink-0" />
              {error}
            </div>
          )}
          {loading ? (
            <div className="flex items-center justify-center py-16 text-slate-400">
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              <span className="text-sm">加载中...</span>
            </div>
          ) : entries.length === 0 ? (
            <div className="py-16 text-center text-sm text-slate-400">目录为空</div>
          ) : (
            <table className="min-w-full text-sm">
              <thead className="sticky top-0 bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-2.5">名称</th>
                  <th className="hidden px-5 py-2.5 sm:table-cell">大小</th>
                  <th className="hidden px-5 py-2.5 md:table-cell">修改时间</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {entries.map((entry) => (
                  <tr
                    key={entry.relativePath}
                    onClick={() => {
                      if (entry.isDirectory) {
                        enterDir(entry);
                      } else {
                        setSelected(entry);
                      }
                    }}
                    className={`cursor-pointer transition ${
                      !entry.isDirectory && selected?.relativePath === entry.relativePath
                        ? 'bg-blue-50'
                        : 'hover:bg-slate-50'
                    }`}
                  >
                    <td className="px-5 py-2.5">
                      <div className="flex items-center gap-2.5">
                        {entry.isDirectory ? (
                          <FolderOpen className="h-4 w-4 flex-shrink-0 text-amber-400" />
                        ) : (
                          <File className="h-4 w-4 flex-shrink-0 text-slate-400" />
                        )}
                        <span className={`truncate ${entry.isDirectory ? 'font-medium text-slate-800' : 'text-slate-700'}`}>
                          {entry.name}
                        </span>
                        {!entry.isDirectory && selected?.relativePath === entry.relativePath && (
                          <Check className="ml-auto h-4 w-4 flex-shrink-0 text-blue-600" />
                        )}
                      </div>
                    </td>
                    <td className="hidden px-5 py-2.5 text-slate-500 sm:table-cell">
                      {entry.isDirectory ? '-' : formatSize(entry.size)}
                    </td>
                    <td className="hidden px-5 py-2.5 text-slate-500 md:table-cell">
                      {formatDate(entry.lastModified)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Footer: selected file preview + confirm */}
        <div className="flex items-center justify-between gap-3 border-t border-slate-200 bg-slate-50 px-5 py-3">
          <div className="min-w-0 flex-1">
            {selected ? (
              <div className="flex items-center gap-2">
                <File className="h-4 w-4 flex-shrink-0 text-blue-500" />
                <span className="truncate text-sm font-medium text-slate-800">{selected.name}</span>
                <span className="ml-1 flex-shrink-0 text-xs text-slate-400">{formatSize(selected.size)}</span>
              </div>
            ) : (
              <span className="text-sm text-slate-400">点击文件行选中，再点击「确认选择」填入路径</span>
            )}
          </div>
          <div className="flex flex-shrink-0 gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-none border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              取消
            </button>
            <button
              type="button"
              disabled={!selected}
              onClick={() => {
                if (selected) {
                  onSelect(selected.downloadUrl, selected.name);
                  onClose();
                }
              }}
              className="rounded-none bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              确认选择
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
