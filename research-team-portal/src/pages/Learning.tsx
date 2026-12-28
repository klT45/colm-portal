import React, { useEffect, useState } from 'react';
import { FileText, Video, Calendar, Download, Folder, LoaderCircle, MapPin, Pin, UserRound } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { apiService } from '../services/apiService';
import { MeetingNotice, meetingNoticeService } from '../services/meetingNoticeService';
import { PageHero } from '../components/ui/PageHero';
import type { DocDto, DocTypeDto } from '../types/documents';

export const Learning: React.FC = () => {
  const { t, language } = useLanguage();

  const [docTypes, setDocTypes] = useState<DocTypeDto[]>([]);
  const [docs, setDocs] = useState<DocDto[]>([]);
  const [meetingNotices, setMeetingNotices] = useState<MeetingNotice[]>([]);
  const [selectedTypeId, setSelectedTypeId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [docsFailed, setDocsFailed] = useState(false);
  const [downloadingId, setDownloadingId] = useState<number | null>(null);
  const [downloadError, setDownloadError] = useState('');

  useEffect(() => {
    const fetchDocData = async () => {
      try {
        const [typesData, docsData] = await Promise.all([
          apiService.getDocTypes(),
          apiService.getDocs()
        ]);
        setDocTypes(typesData);
        setDocs(docsData);
        if (typesData.length > 0) {
          setSelectedTypeId(typesData[0].id);
        }
      } catch {
        setDocsFailed(true);
      } finally {
        setLoading(false);
      }
    };
    fetchDocData();
  }, []);

  useEffect(() => {
    let cancelled = false;
    meetingNoticeService.listPublic(language, 50)
      .then((data) => {
        if (!cancelled) setMeetingNotices(data);
      })
      .catch((error) => {
        console.error('Failed to fetch meeting notices:', error);
        if (!cancelled) setMeetingNotices([]);
      });
    return () => {
      cancelled = true;
    };
  }, [language]);

  const handleDownload = async (doc: DocDto) => {
    if (downloadingId !== null) return;
    setDownloadingId(doc.id);
    setDownloadError('');
    try {
      const { blob, filename } = await apiService.downloadDoc(doc.id);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename !== 'download' ? filename : `${doc.docName}.${doc.fileType}`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 10000);
    } catch (error) {
      setDownloadError(error instanceof Error ? error.message : (language === 'cn' ? '资料下载失败' : 'Failed to download document'));
    } finally {
      setDownloadingId(null);
    }
  };

  const filteredDocs = selectedTypeId
    ? docs.filter(doc => doc.typeId === selectedTypeId)
    : docs;

  const getFileIcon = (fileType: string) => {
    const ext = fileType.toLowerCase();
    switch (ext) {
      case 'pdf':
        return <FileText size={16} className="text-red-500" />;
      case 'ppt':
      case 'pptx':
        return <FileText size={16} className="text-orange-500" />;
      case 'doc':
      case 'docx':
        return <FileText size={16} className="text-blue-500" />;
      default:
        return <FileText size={16} className="text-slate-500" />;
    }
  };

  const formatMeetingTime = (value?: string | null) => {
    if (!value) return language === 'cn' ? '\u65f6\u95f4\u5f85\u5b9a' : 'Time TBD';
    return new Date(value).toLocaleString(language === 'cn' ? 'zh-CN' : 'en-US', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="min-h-screen bg-slate-50">
        <PageHero title={t('learn.title')} subtitle={t('learn.desc')} />
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
            <div className="rounded-none border border-slate-200/80 bg-white px-5 py-6 shadow-sm md:px-7 md:py-8">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Documentation Column */}
                <div className="lg:col-span-2 space-y-10">
                    <section>
                        <div className="mb-5 rounded-none border border-slate-200 bg-slate-50 px-5 py-5">
                            <h3 className="flex items-center text-xl font-bold text-slate-900">
                                <FileText className="mr-2 text-blue-600" /> {t('learn.docs')}
                            </h3>
                        </div>

                        {/* Type Filter Tabs */}
                        {docTypes.length > 0 && (
                          <div className="mb-4 rounded-none border border-slate-200 bg-white p-3">
                            <div className="flex flex-wrap gap-2">
                            {docTypes.map(type => (
                              <button
                                key={type.id}
                                onClick={() => setSelectedTypeId(type.id)}
                                className={`inline-flex items-center rounded-none px-3 py-2 text-sm font-medium transition-colors ${
                                  selectedTypeId === type.id
                                    ? 'bg-blue-100 text-blue-700 border border-blue-300'
                                    : 'bg-slate-100 text-slate-600 border border-slate-200 hover:bg-slate-200'
                                }`}
                              >
                                <Folder size={14} className="mr-1.5" />
                                {type.typeName}
                              </button>
                            ))}
                            </div>
                          </div>
                        )}

                        {downloadError && (
                          <div role="alert" className="mb-3 rounded-none border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-600">
                            {downloadError}
                          </div>
                        )}
                        <div className="overflow-hidden rounded-none border border-slate-200 bg-white">
                            {loading ? (
                              <div className="flex h-32 items-center justify-center">
                                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                              </div>
                            ) : docsFailed ? (
                              <div role="alert" className="py-10 text-center text-red-600">
                                {t('learn.docs.failed')}
                              </div>
                            ) : filteredDocs.length === 0 ? (
                              <div className="py-10 text-center text-slate-500">
                                {t('learn.docs.empty')}
                              </div>
                            ) : (
                              <div className="divide-y divide-slate-100">
                              {filteredDocs.map((doc) => (
                                <div
                                  key={doc.id}
                                  className="group flex cursor-pointer items-center justify-between px-5 py-4"
                                  onClick={() => void handleDownload(doc)}
                                >
                                    <div className="flex items-center space-x-3">
                                      {getFileIcon(doc.fileType)}
                                      <span className="text-slate-700 font-medium group-hover:text-blue-700 transition-colors">
                                        {doc.docName}
                                      </span>
                                    </div>
                                    <div className="flex items-center text-xs text-slate-400">
                                        <span className="mr-3 uppercase">{doc.fileType}</span>
                                        {doc.updateTime && (
                                          <span className="mr-3">{doc.updateTime.split('T')[0]}</span>
                                        )}
                                        {downloadingId === doc.id
                                          ? <LoaderCircle size={14} className="animate-spin text-blue-600" />
                                          : <Download size={14} className="group-hover:text-blue-600" />}
                                    </div>
                                </div>
                              ))}
                              </div>
                            )}
                        </div>
                    </section>

                    <section>
                        <div className="mb-5 rounded-none border border-slate-200 bg-slate-50 px-5 py-5">
                            <h3 className="flex items-center text-xl font-bold text-slate-900">
                                <Video className="mr-2 text-blue-600" /> {t('learn.videos')}
                            </h3>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {[1, 2].map((i) => (
                                <div key={i} className="aspect-video bg-slate-200 rounded-none relative group cursor-pointer overflow-hidden">
                                     <img src={`/images/webinar-${i}.jpg`} alt="Webinar thumbnail" className="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-opacity" />
                                     <div className="absolute inset-0 flex items-center justify-center">
                                        <div className="w-12 h-12 bg-white/90 rounded-none flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                                            <div className="w-0 h-0 border-t-[8px] border-t-transparent border-l-[14px] border-l-blue-600 border-b-[8px] border-b-transparent ml-1"></div>
                                        </div>
                                     </div>
                                     <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4">
                                        <p className="text-white font-medium text-sm">Introduction to Convective Parameterization</p>
                                     </div>
                                </div>
                            ))}
                        </div>
                    </section>
                </div>

                {/* Meeting Notices Column */}
                <aside>
                    <div className="mb-5 rounded-none border border-slate-200 bg-slate-50 px-5 py-5">
                        <h3 className="flex items-center text-xl font-bold text-slate-900">
                            <Calendar className="mr-2 text-blue-600" /> {language === 'cn' ? '\u7ec4\u4f1a\u901a\u77e5' : 'Meeting Notices'}
                        </h3>
                    </div>
                    <div className="overflow-hidden rounded-none border border-slate-200 bg-white shadow-sm divide-y divide-slate-100">
                        {meetingNotices.length === 0 ? (
                          <div className="px-5 py-10 text-center text-sm text-slate-500">
                            {language === 'cn' ? '\u6682\u65e0\u7ec4\u4f1a\u901a\u77e5' : 'No meeting notices yet'}
                          </div>
                        ) : meetingNotices.map((notice) => (
                            <article key={notice.id} className="p-4 transition-colors hover:bg-slate-50">
                                <h4 className="flex items-center gap-1.5 text-sm font-semibold leading-6 text-slate-900">
                                  {notice.isPinned && <Pin className="h-3.5 w-3.5 shrink-0 text-blue-600" />}
                                  <span>{notice.title || notice.titleCn}</span>
                                </h4>
                                {notice.summary ? (
                                  <p className="mt-1 line-clamp-3 text-xs leading-5 text-slate-500">{notice.summary}</p>
                                ) : null}
                                <div className="mt-3 space-y-2 text-xs text-slate-500">
                                  <div className="flex items-center gap-2">
                                    <Calendar className="h-3.5 w-3.5 text-blue-600" />
                                    <span>{formatMeetingTime(notice.meetingTime)}</span>
                                  </div>
                                  {notice.location ? (
                                    <div className="flex items-center gap-2">
                                      <MapPin className="h-3.5 w-3.5 text-blue-600" />
                                      <span>{notice.location}</span>
                                    </div>
                                  ) : null}
                                  {notice.speaker ? (
                                    <div className="flex items-center gap-2">
                                      <UserRound className="h-3.5 w-3.5 text-blue-600" />
                                      <span>{notice.speaker}</span>
                                    </div>
                                  ) : null}
                                </div>
                            </article>
                        ))}
                    </div>
                </aside>

                {/* Events Column */}
                <aside className="hidden" aria-hidden="true">
                    <div className="mb-5 rounded-none border border-slate-200 bg-slate-50 px-5 py-5">
                        <h3 className="flex items-center text-xl font-bold text-slate-900">
                            <Calendar className="mr-2 text-blue-600" /> {t('learn.events')}
                        </h3>
                    </div>
                    <div className="overflow-hidden rounded-none border border-slate-200 bg-white shadow-sm divide-y divide-slate-100">
                        {[
                            { date: "Oct 25", title: "Quarterly Review", time: "14:00 GMT" },
                            { date: "Nov 02", title: "Guest Lecture: Dr. Smith", time: "10:00 GMT" },
                            { date: "Nov 15", title: "Open Data Workshop", time: "09:00 GMT" },
                        ].map((event, idx) => (
                            <div key={idx} className="p-4 flex items-start space-x-4 hover:bg-slate-50 transition-colors">
                                <div className="bg-blue-50 text-blue-700 rounded-none px-3 py-2 text-center min-w-[60px]">
                                    <div className="text-xs font-bold uppercase">{event.date.split(' ')[0]}</div>
                                    <div className="text-lg font-bold">{event.date.split(' ')[1]}</div>
                                </div>
                                <div>
                                    <h4 className="font-semibold text-slate-900 text-sm">{event.title}</h4>
                                    <p className="text-xs text-slate-500 mt-1">{event.time} • Room 304</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </aside>
            </div>
            </div>
        </div>
    </div>
  );
};
