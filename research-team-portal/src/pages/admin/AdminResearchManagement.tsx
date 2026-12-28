import { useEffect, useState, type FormEvent } from 'react';
import { Edit3, Plus, Trash2 } from 'lucide-react';
import { ModalShell } from '../../components/admin/ModalShell';
import { useLanguage } from '../../contexts/LanguageContext';
import { adminResearchService as service } from '../../services/adminResearchService';
import type { Publication, ResearchProject } from '../../types';
import {
  adminHeaderCardClass, adminIconButtonClass, adminIconDangerButtonClass, adminPageShellClass,
  adminSecondaryButtonClass, adminSegmentButton, adminSegmentClass,
} from './adminUi';

type RecordItem = Publication | ResearchProject;
const primary = 'inline-flex items-center justify-center gap-2 rounded-none bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50';
const field = 'mt-1 w-full rounded-none border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:border-blue-600';

export const AdminResearchManagement = () => {
  const { language } = useLanguage();
  const cn = language === 'cn';
  const [papers, setPapers] = useState(true);
  const [rows, setRows] = useState<RecordItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [editor, setEditor] = useState<RecordItem | 'new' | null>(null);
  const paper = editor && editor !== 'new' && 'title' in editor ? editor : undefined;
  const project = editor && editor !== 'new' && 'projectName' in editor ? editor : undefined;
  const add = papers ? (cn ? '新增论文' : 'Add publication') : (cn ? '新增项目' : 'Add project');
  const edit = cn ? '编辑' : 'Edit';
  const remove = cn ? '删除' : 'Delete';

  useEffect(() => {
    let active = true;
    setError('');
    setLoading(true);
    setRows([]);
    (papers ? service.publications() : service.projects())
      .then(data => { if (active) setRows(data); })
      .catch((err: Error) => { if (active) setError(err.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [papers]);

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const text = (key: string) => String(form.get(key) ?? '').trim();
    const type = text('publicationType');
    if (!papers && text('endYear') && Number(text('endYear')) < Number(text('startYear'))) {
      setError(cn ? '结束年份不能早于开始年份' : 'End year cannot precede start year.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const saved = papers ? await service.savePublication({
        publicationType: type === '土地模型技术指南' ? type : 'ISI索引期刊论文',
        title: text('title'), authors: text('authors'), year: Number(text('year')),
        source: text('source'), url: text('url'), journal: text('journal'),
        volume: text('volume'), pages: text('pages'), doi: text('doi'),
      }, paper?.id) : await service.saveProject({
        projectName: text('projectName'), role: text('role'), fundingAgency: text('fundingAgency'),
        startYear: Number(text('startYear')), endYear: Number(text('endYear')) || undefined,
        description: text('description'),
      }, project?.id);
      setRows(prev => editor === 'new' ? [saved, ...prev] : prev.map(item => item.id === saved.id ? saved : item));
      setEditor(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : cn ? '保存失败' : 'Save failed');
    } finally {
      setBusy(false);
    }
  };

  const deleteItem = async (item: RecordItem) => {
    const name = 'title' in item ? item.title : item.projectName;
    if (!window.confirm(cn ? `确认删除“${name}”？` : `Delete “${name}”?`)) return;
    setBusy(true);
    setError('');
    try {
      if ('title' in item) await service.deletePublication(item.id);
      else await service.deleteProject(item.id);
      setRows(prev => prev.filter(row => row.id !== item.id));
    } catch (err) {
      setError(err instanceof Error ? err.message : cn ? '删除失败' : 'Delete failed');
    } finally {
      setBusy(false);
    }
  };

  const close = () => { if (!busy) { setEditor(null); setError(''); } };
  const alert = error && <p role="alert" className="bg-red-50 p-3 text-sm text-red-600">{error}</p>;
  return (
    <div className={adminPageShellClass}>
      <div className={`${adminHeaderCardClass} flex flex-wrap items-center justify-between gap-4`}>
        <h1 className="text-xl font-semibold text-slate-900">{cn ? '论文与科研项目' : 'Publications & Projects'}</h1>
        <div className={adminSegmentClass}>
          <button disabled={busy} className={adminSegmentButton(papers)} onClick={() => setPapers(true)}>{cn ? '发表论文' : 'Publications'}</button>
          <button disabled={busy} className={adminSegmentButton(!papers)} onClick={() => setPapers(false)}>{cn ? '科研项目' : 'Projects'}</button>
        </div>
        <button disabled={busy || loading} className={primary} onClick={() => { setError(''); setEditor('new'); }}><Plus size={16} />{add}</button>
      </div>
      {!editor && alert}
      <div className="divide-y divide-slate-200 border border-slate-200 bg-white">
        {(loading || (!rows.length && !error)) && <p className="p-6 text-slate-500">{loading ? (cn ? '加载中…' : 'Loading…') : (cn ? '暂无记录' : 'No records')}</p>}
        {rows.map(item => (
          <div key={item.id} className="flex items-center gap-3 p-4 hover:bg-slate-50">
            <div className="min-w-0 flex-1 break-words">
              <h2 className="font-medium text-slate-900">{'title' in item ? item.title : item.projectName}</h2>
              <p className="mt-1 text-sm text-slate-500">{'title' in item
                ? [item.year, item.authors, item.journal || item.source].filter(Boolean).join(' · ')
                : `${item.startYear} – ${item.endYear ?? (cn ? '至今' : 'Present')} · ${item.role}`}</p>
            </div>
            <button disabled={busy} title={edit} className={adminIconButtonClass} onClick={() => { setError(''); setEditor(item); }}><Edit3 size={16} /></button>
            <button disabled={busy} title={remove} className={adminIconDangerButtonClass} onClick={() => deleteItem(item)}><Trash2 size={16} /></button>
          </div>
        ))}
      </div>
      {editor && (
        <ModalShell title={editor === 'new' ? add : edit} onClose={close} closeLabel={cn ? '关闭' : 'Close'} maxWidthClass="max-w-2xl">
          <form onSubmit={save}>
            <fieldset disabled={busy} className="grid min-w-0 gap-4 text-sm text-slate-700 sm:grid-cols-2">
              {papers ? <>
                <label>{cn ? '类型' : 'Type'}
                  <select name="publicationType" defaultValue={paper?.publicationType} className={field}>
                    <option value="ISI索引期刊论文">{cn ? 'ISI索引期刊论文' : 'ISI journal paper'}</option>
                    <option value="土地模型技术指南">{cn ? '土地模型技术指南' : 'Land model technical guide'}</option>
                  </select>
                </label>
                <label>{cn ? '年份' : 'Year'} *<input className={field} name="year" type="number" min="1000" max="9999" required defaultValue={paper?.year} /></label>
                <label className="sm:col-span-2">{cn ? '标题' : 'Title'} *<input className={field} name="title" required pattern=".*\S.*" defaultValue={paper?.title} /></label>
                {([['authors', '作者', 'Authors'], ['journal', '期刊', 'Journal'], ['volume', '卷期', 'Volume'], ['pages', '页码', 'Pages'], ['source', '来源', 'Source'], ['doi', 'DOI', 'DOI']] as const).map(([key, zh, en]) => (
                  <label key={key}>{cn ? zh : en}<input className={field} name={key} defaultValue={paper?.[key]} /></label>
                ))}
                <label className="sm:col-span-2">{cn ? '链接' : 'URL'}<input className={field} name="url" pattern="https?://.+|/[^/].*" placeholder="https://" defaultValue={paper?.url} /></label>
              </> : <>
                <label className="sm:col-span-2">{cn ? '项目名称' : 'Project name'} *<input className={field} name="projectName" maxLength={500} required pattern=".*\S.*" defaultValue={project?.projectName} /></label>
                <label>{cn ? '承担角色' : 'Role'} *<input className={field} name="role" required pattern=".*\S.*" maxLength={50} defaultValue={project?.role} /></label>
                <label>{cn ? '资助机构' : 'Funding agency'}<input className={field} name="fundingAgency" maxLength={200} defaultValue={project?.fundingAgency} /></label>
                <label>{cn ? '开始年份' : 'Start year'} *<input className={field} name="startYear" type="number" min="1000" max="9999" required defaultValue={project?.startYear} /></label>
                <label>{cn ? '结束年份' : 'End year'}<input className={field} name="endYear" type="number" min="1000" max="9999" placeholder={cn ? '留空表示进行中' : 'Blank if ongoing'} defaultValue={project?.endYear} /></label>
                <label className="sm:col-span-2">{cn ? '项目介绍' : 'Description'}<textarea className={field} name="description" rows={4} defaultValue={project?.description} /></label>
              </>}
            </fieldset>
            {alert}
            <div className="mt-5 flex justify-end gap-3">
              <button type="button" disabled={busy} className={adminSecondaryButtonClass} onClick={close}>{cn ? '取消' : 'Cancel'}</button>
              <button disabled={busy} className={primary}>{cn ? '保存' : 'Save'}</button>
            </div>
          </form>
        </ModalShell>
      )}
    </div>
  );
};
