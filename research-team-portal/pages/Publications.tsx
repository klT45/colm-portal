import React, { useState, useEffect, useMemo } from 'react';
import { FileText, Search, X, ExternalLink, BookOpen, FileBadge, Briefcase } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useSecondaryNav } from '../contexts/SecondaryNavContext';
import { apiService } from '../services/apiService';
import { Publication, ResearchProject } from '../types';

type PublicationTabType = 'all' | '土地模型技术指南' | 'ISI索引期刊论文';
type MainTabType = 'publications' | 'projects';

export const Publications: React.FC = () => {
    const { t } = useLanguage();
    const { setItems, activeKey, setActiveKey } = useSecondaryNav();
    const selectedSection: MainTabType = activeKey === 'projects' ? 'projects' : 'publications';

    // Publications state
    const [publications, setPublications] = useState<Publication[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<PublicationTabType>('all');
    const [query, setQuery] = useState('');

    // Research Projects state
    const [researchProjects, setResearchProjects] = useState<ResearchProject[]>([]);
    const [projectsLoading, setProjectsLoading] = useState(false);

    useEffect(() => {
        setItems([
            { key: 'publications', label: 'pub.publications' },
            { key: 'projects', label: 'pub.researchProjects' },
        ]);

        if (activeKey !== 'publications' && activeKey !== 'projects') {
            setActiveKey('publications');
        }
    }, [activeKey, setActiveKey, setItems]);

    useEffect(() => {
        apiService.getPublications().then((data) => {
            setPublications(data);
            setLoading(false);
        }).catch(() => {
            setLoading(false);
        });
    }, []);

    useEffect(() => {
        if (selectedSection === 'projects' && researchProjects.length === 0) {
            setProjectsLoading(true);
            apiService
                .getResearchProjects()
                .then(setResearchProjects)
                .catch(console.error)
                .finally(() => setProjectsLoading(false));
        }
    }, [selectedSection, researchProjects.length]);

    const filteredPublications = useMemo(() => {
        const q = query.trim().toLowerCase();
        return publications.filter((pub) => {
            if (activeTab !== 'all' && pub.publicationType !== activeTab) return false;
            if (!q) return true;
            const haystack = [pub.title, pub.authors, pub.journal, pub.year?.toString(), pub.doi].filter(Boolean).join(' ').toLowerCase();
            return haystack.includes(q);
        });
    }, [publications, activeTab, query]);

    const groupedByYear = useMemo(() => {
        const groups: { [key: number]: Publication[] } = {};
        filteredPublications.forEach((pub) => {
            const year = pub.year || 0;
            if (!groups[year]) groups[year] = [];
            groups[year].push(pub);
        });
        return Object.entries(groups)
            .map(([year, pubs]) => ({ year: parseInt(year), publications: pubs }))
            .sort((a, b) => b.year - a.year);
    }, [filteredPublications]);

    const formatCitation = (pub: Publication) => {
        if (pub.publicationType === 'ISI索引期刊论文') {
            const parts = [pub.authors, `(${pub.year})`, pub.title, pub.journal, pub.volume, pub.pages, pub.doi].filter(Boolean);
            return parts.join('. ');
        }
        return pub.authors || '';
    };

    const formatYearRange = (start: number, end?: number) =>
        end ? `${start} - ${end}` : `${start} - Present`;

    const renderPublicationItem = (pub: Publication) => {
        const isTechGuide = pub.publicationType === '土地模型技术指南';

        return (
            <div key={pub.id} className="p-5 hover:bg-slate-50 transition-colors">
                <div className="flex items-start gap-3">
                    <div className={`w-10 h-10 rounded-none flex items-center justify-center flex-shrink-0 ${
                        isTechGuide ? 'bg-emerald-100 text-emerald-600' : 'bg-blue-100 text-blue-600'
                    }`}>
                        {isTechGuide ? <BookOpen size={20} /> : <FileBadge size={20} />}
                    </div>
                    <div className="min-w-0 flex-1">
                        <h4 className="font-medium text-slate-900 text-sm leading-relaxed">{pub.title}</h4>
                        <p className="text-xs text-slate-500 mt-1">{formatCitation(pub)}</p>
                        {isTechGuide && pub.source && (
                            <p className="text-xs text-slate-400 mt-1">来源: {pub.source}</p>
                        )}
                        {!isTechGuide && pub.doi && (
                            <a
                                href={`https://doi.org/${pub.doi}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="mt-2 inline-flex items-center text-xs text-blue-600 hover:text-blue-800"
                            >
                                <ExternalLink size={12} className="mr-1" />
                                DOI: {pub.doi}
                            </a>
                        )}
                        {isTechGuide && pub.url && (
                            <a
                                href={pub.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="mt-2 ml-3 inline-flex items-center text-xs text-blue-600 hover:text-blue-800"
                            >
                                <ExternalLink size={12} className="mr-1" />
                                访问链接
                            </a>
                        )}
                    </div>
                </div>
            </div>
        );
    };

    const tabCounts = useMemo(() => ({
        all: publications.length,
        '土地模型技术指南': publications.filter(p => p.publicationType === '土地模型技术指南').length,
        'ISI索引期刊论文': publications.filter(p => p.publicationType === 'ISI索引期刊论文').length,
    }), [publications]);

    return (
        <div className="min-h-screen bg-slate-50">
            <div className="relative overflow-hidden border-b border-slate-200 bg-gradient-to-b from-slate-100 via-white to-slate-50">
                <div className="absolute inset-0 pointer-events-none">
                    <div className="absolute -top-24 -right-24 h-80 w-80 rounded-none bg-blue-600/10 blur-3xl" />
                    <div className="absolute -bottom-28 -left-24 h-96 w-96 rounded-none bg-slate-900/10 blur-3xl" />
                </div>
                <div className="relative mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
                    <div className="max-w-4xl">
                        <h1 className="text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">{t('pub.title')}</h1>
                        <p className="mt-3 max-w-3xl text-base leading-7 text-slate-600 md:text-lg">{t('pub.desc')}</p>
                    </div>
                </div>
            </div>

            <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-9">
                {selectedSection === 'publications' ? (
                    // Publications Section
                    <>
                        {/* Tab Filters */}
                        <div className="mb-6 overflow-hidden rounded-none border border-slate-200 bg-white shadow-sm">
                            <div className="border-b border-slate-200 bg-slate-50 px-5 py-4">
                                <div className="flex flex-wrap items-center gap-2">
                                    <button
                                        onClick={() => setActiveTab('all')}
                                        className={`rounded-none px-3 py-2 text-sm font-medium transition-colors ${
                                            activeTab === 'all'
                                                ? 'bg-blue-600 text-white'
                                                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                        }`}
                                    >
                                        全部 ({tabCounts.all})
                                    </button>
                                    <button
                                        onClick={() => setActiveTab('土地模型技术指南')}
                                        className={`flex items-center gap-1.5 rounded-none px-3 py-2 text-sm font-medium transition-colors ${
                                            activeTab === '土地模型技术指南'
                                                ? 'bg-emerald-600 text-white'
                                                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                        }`}
                                    >
                                        <BookOpen size={14} />
                                        土地模型技术指南 ({tabCounts['土地模型技术指南']})
                                    </button>
                                    <button
                                        onClick={() => setActiveTab('ISI索引期刊论文')}
                                        className={`flex items-center gap-1.5 rounded-none px-3 py-2 text-sm font-medium transition-colors ${
                                            activeTab === 'ISI索引期刊论文'
                                                ? 'bg-blue-600 text-white'
                                                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                        }`}
                                    >
                                        <FileBadge size={14} />
                                        ISI索引期刊论文 ({tabCounts['ISI索引期刊论文']})
                                    </button>
                                </div>
                            </div>

                            {/* Search */}
                            <div className="border-b border-slate-200 px-5 py-4">
                                <div className="relative">
                                    <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                                    <input
                                        value={query}
                                        onChange={(e) => setQuery(e.target.value)}
                                        placeholder="搜索出版物..."
                                        className="w-full pl-9 pr-9 py-2 rounded-none border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/30 text-sm"
                                    />
                                    {query && (
                                        <button
                                            onClick={() => setQuery('')}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                                        >
                                            <X size={16} />
                                        </button>
                                    )}
                                </div>
                            </div>

                            {/* Results Count */}
                            <div className="border-b border-slate-200 bg-slate-50 px-5 py-3">
                                <p className="text-xs text-slate-500">
                                    共找到 {filteredPublications.length} 条结果
                                </p>
                            </div>
                        </div>

                        {/* Publications List */}
                        {loading ? (
                            <div className="bg-white rounded-none shadow-sm border border-slate-200 p-12 text-center">
                                <div className="animate-spin w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full mx-auto mb-3"></div>
                                <p className="text-slate-500 text-sm">加载中...</p>
                            </div>
                        ) : filteredPublications.length === 0 ? (
                            <div className="bg-white rounded-none shadow-sm border border-slate-200 p-12 text-center">
                                <FileText size={40} className="mx-auto mb-3 text-slate-300" />
                                <p className="text-slate-500">未找到相关出版物</p>
                            </div>
                        ) : (
                            <div className="overflow-hidden rounded-none border border-slate-200 bg-white shadow-sm">
                                {groupedByYear.map(({ year, publications: yearPubs }) => (
                                    <div key={year}>
                                        {/* Year Header */}
                                        <div className="sticky top-0 z-10 border-b border-slate-200 bg-slate-50 px-5 py-3">
                                            <h3 className="font-semibold text-slate-700 text-sm">{year} 年</h3>
                                        </div>
                                        <div className="divide-y divide-slate-100">
                                            {yearPubs.map(renderPublicationItem)}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </>
                ) : (
                    // Research Projects Section
                    <div className="overflow-hidden rounded-none border border-slate-200 bg-white shadow-sm">
                        <div className="border-b border-slate-200 bg-slate-50 px-6 py-5">
                            <h3 className="font-semibold text-slate-900">
                                {t('pub.researchProjects')}
                            </h3>
                            <p className="text-sm text-slate-600 mt-1">
                                {researchProjects.length} {t('pub.projects')}
                            </p>
                        </div>
                        <div className="divide-y divide-slate-200">
                            {researchProjects.length === 0 ? (
                                <div className="p-6 text-slate-500 text-center">
                                    {projectsLoading ? '加载中...' : '暂无数据'}
                                </div>
                            ) : (
                                researchProjects.map((project) => (
                                    <div key={project.id} className="p-6">
                                        <div className="flex items-start gap-4">
                                            <div className="w-11 h-11 rounded-none bg-blue-100 flex items-center justify-center text-blue-600 flex-shrink-0">
                                                <Briefcase size={22} />
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <h4 className="font-semibold text-slate-900">{project.projectName}</h4>
                                                <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-slate-600">
                                                    <span className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded-none">{project.role}</span>
                                                    <span className="text-slate-500">
                                                        {formatYearRange(project.startYear, project.endYear)}
                                                    </span>
                                                    {project.fundingAgency && (
                                                        <span className="text-slate-500">| {project.fundingAgency}</span>
                                                    )}
                                                </div>
                                                {project.description && (
                                                    <p className="mt-2 text-sm text-slate-600">{project.description}</p>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};
