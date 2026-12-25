import React, { useState, useEffect } from 'react';
import { forumService, Feedback, CreateFeedbackRequest } from '../services/forumService';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { MessageSquareText, Plus, Send, ShieldCheck, User, Clock, Reply } from 'lucide-react';

// 翻译包装组件 - 用于翻译动态内容
const TranslatedText: React.FC<{ text: string }> = ({ text }) => {
  return <>{text}</>;
};

export const Forum: React.FC = () => {
  const { isAdmin } = useAuth();
  const { t, language } = useLanguage();
  const admin = isAdmin();
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [formData, setFormData] = useState<CreateFeedbackRequest>({ title: '', content: '' });
  const [replyData, setReplyData] = useState<{ [key: number]: string }>({});
  const [replyStatusData, setReplyStatusData] = useState<{ [key: number]: 'reviewed' | 'resolved' }>({});
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'reviewed' | 'resolved'>(admin ? 'pending' : 'all');
  const [selectedFeedbackId, setSelectedFeedbackId] = useState<number | null>(null);

  useEffect(() => {
    if (admin) {
      setStatusFilter('pending');
    }
    loadFeedbacks();
  }, [admin]);

  useEffect(() => {
    if (!admin) return;
    if (visibleFeedbacks.length === 0) {
      setSelectedFeedbackId(null);
      return;
    }
    const exists = selectedFeedbackId != null && visibleFeedbacks.some((f) => f.id === selectedFeedbackId);
    if (!exists) {
      setSelectedFeedbackId(visibleFeedbacks[0].id);
    }
  }, [admin, statusFilter, feedbacks]);

  const loadFeedbacks = async () => {
    try {
      setLoading(true);
      const data = admin ? await forumService.getAllFeedbacks() : await forumService.getMyFeedbacks();
      setFeedbacks(data);
    } catch (error) {
      console.error('Failed to load feedbacks:', error);
    } finally {
      setLoading(false);
    }
  };

  const visibleFeedbacks = statusFilter === 'all'
    ? feedbacks
    : feedbacks.filter((f) => f.status === statusFilter);

  const statusCounts = feedbacks.reduce(
    (acc, f) => {
      acc[f.status] = (acc[f.status] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await forumService.createFeedback(formData);
      setFormData({ title: '', content: '' });
      setShowCreateForm(false);
      loadFeedbacks();
    } catch (error) {
      console.error('Failed to create feedback:', error);
    }
  };

  const handleReply = async (feedbackId: number) => {
    try {
      const status = replyStatusData[feedbackId] || 'reviewed';
      await forumService.replyFeedback(feedbackId, {
        adminReply: replyData[feedbackId] || '',
        status,
      });
      setReplyData({ ...replyData, [feedbackId]: '' });
      setReplyStatusData({ ...replyStatusData, [feedbackId]: 'reviewed' });
      loadFeedbacks();
    } catch (error) {
      console.error('Failed to reply feedback:', error);
    }
  };

  const getStatusBadge = (status: string) => {
    const colors = {
      pending: 'bg-amber-50 text-amber-800 border-amber-200',
      reviewed: 'bg-sky-50 text-sky-800 border-sky-200',
      resolved: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    };
    return colors[status as keyof typeof colors] || colors.pending;
  };

  const getStatusText = (status: string) => {
    const texts = {
      pending: t('forum.status.pending') || '待处理',
      reviewed: t('forum.status.reviewed') || '已查看',
      resolved: t('forum.status.resolved') || '已解决',
    };
    return texts[status as keyof typeof texts] || status;
  };

  const selectedFeedback = selectedFeedbackId == null
    ? null
    : visibleFeedbacks.find((f) => f.id === selectedFeedbackId) || null;

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-white border border-slate-200 rounded-none p-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-none bg-slate-900 text-white flex items-center justify-center">
              <MessageSquareText className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xl font-semibold text-slate-900">{t('forum.title') || '论坛反馈'}</div>
              <div className="mt-1 text-sm text-slate-600">{t('forum.loading') || 'Loading...'}</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="bg-white border border-slate-200 rounded-none">
        <div className="p-6 border-b border-slate-100">
          <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-none bg-slate-900 text-white flex items-center justify-center">
                <MessageSquareText className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-slate-900">{t('forum.title') || '论坛反馈'}</h1>
                <p className="mt-1 text-sm text-slate-600">
                  {admin
                    ? (language === 'cn'
                      ? '管理员在此处理内部用户反馈，进行回复与状态更新。'
                      : 'Admins review internal feedback and reply with status updates.')
                    : (t('forum.desc') || '提交反馈给管理员，跟踪处理状态与回复。')}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {admin && (
                <div className="hidden sm:flex items-center gap-2 px-3 py-2 rounded-none bg-slate-50 border border-slate-200 text-slate-700 text-sm">
                  <ShieldCheck className="w-4 h-4" />
                  <span>{t('forum.adminMode') || '管理员模式'}</span>
                </div>
              )}

              {!admin && (
                <button
                  onClick={() => setShowCreateForm(!showCreateForm)}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-none text-sm font-medium border transition-colors ${
                    showCreateForm
                      ? 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                      : 'bg-slate-900 border-slate-900 text-white hover:bg-slate-800'
                  }`}
                >
                  <Plus className="w-4 h-4" />
                  {showCreateForm ? (t('forum.cancel') || '取消') : (t('forum.newFeedback') || '新建反馈')}
                </button>
              )}
            </div>
          </div>

          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="inline-flex p-1 rounded-none bg-slate-100 border border-slate-200">
              <button
                onClick={() => setStatusFilter('all')}
                className={`px-4 py-2 rounded-none text-sm font-medium transition-colors ${
                  statusFilter === 'all'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {t('products.filter.all') || 'All'} ({feedbacks.length})
              </button>
              <button
                onClick={() => setStatusFilter('pending')}
                className={`px-4 py-2 rounded-none text-sm font-medium transition-colors ${
                  statusFilter === 'pending'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {getStatusText('pending')} ({statusCounts.pending || 0})
              </button>
              <button
                onClick={() => setStatusFilter('reviewed')}
                className={`px-4 py-2 rounded-none text-sm font-medium transition-colors ${
                  statusFilter === 'reviewed'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {getStatusText('reviewed')} ({statusCounts.reviewed || 0})
              </button>
              <button
                onClick={() => setStatusFilter('resolved')}
                className={`px-4 py-2 rounded-none text-sm font-medium transition-colors ${
                  statusFilter === 'resolved'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {getStatusText('resolved')} ({statusCounts.resolved || 0})
              </button>
            </div>

            <button
              onClick={loadFeedbacks}
              className="px-4 py-2 rounded-none text-sm border border-slate-200 bg-white hover:bg-slate-50"
            >
              {language === 'cn' ? '刷新' : 'Refresh'}
            </button>
          </div>

          {!admin && showCreateForm && (
            <form onSubmit={handleSubmit} className="mt-6 bg-slate-50 border border-slate-200 rounded-none p-5">
              <div className="grid grid-cols-1 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    {t('forum.feedbackTitle') || '标题'}
                  </label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-none bg-white text-sm focus:outline-none focus:ring-2 focus:ring-slate-300"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    {t('forum.feedbackContent') || '内容'}
                  </label>
                  <textarea
                    value={formData.content}
                    onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-none bg-white text-sm focus:outline-none focus:ring-2 focus:ring-slate-300"
                    rows={5}
                    required
                  />
                </div>
                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowCreateForm(false)}
                    className="px-4 py-2 rounded-none text-sm border border-slate-200 bg-white hover:bg-slate-50"
                  >
                    {t('forum.cancel') || '取消'}
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-none text-sm bg-blue-600 text-white hover:bg-blue-700"
                  >
                    <Send className="w-4 h-4" />
                    {t('forum.submit') || '提交'}
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>

        <div className="p-6">
          {visibleFeedbacks.length === 0 ? (
            <div className="border border-dashed border-slate-300 rounded-none p-10 text-center bg-slate-50">
              <div className="mx-auto w-12 h-12 rounded-none bg-white border border-slate-200 flex items-center justify-center text-slate-700">
                <MessageSquareText className="w-6 h-6" />
              </div>
              <div className="mt-4 text-slate-900 font-semibold">
                {t('forum.noFeedbacks') || '暂无反馈'}
              </div>
              <div className="mt-1 text-sm text-slate-600">
                {admin
                  ? (language === 'cn'
                    ? '当前筛选条件下暂无反馈。'
                    : 'No feedbacks under the current filter.')
                  : (t('forum.noFeedbacksTip') || '点击右上角“新建反馈”提交你的问题或建议。')}
              </div>
            </div>
          ) : admin ? (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div className="lg:col-span-1 border border-slate-200 rounded-none bg-white overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-100 text-sm font-semibold text-slate-900">
                  {language === 'cn' ? '反馈列表' : 'Feedbacks'}
                </div>
                <div className="divide-y divide-slate-100">
                  {visibleFeedbacks.map((feedback) => {
                    const active = feedback.id === selectedFeedbackId;
                    return (
                      <button
                        key={feedback.id}
                        type="button"
                        onClick={() => setSelectedFeedbackId(feedback.id)}
                        className={`w-full text-left px-4 py-3 hover:bg-slate-50 transition-colors ${
                          active ? 'bg-slate-50' : 'bg-white'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="text-sm font-semibold text-slate-900 truncate">
                              {feedback.title}
                            </div>
                            <div className="mt-1 text-xs text-slate-600 truncate">
                              {t('forum.submittedBy') || '提交者'}: {feedback.username}
                            </div>
                            <div className="mt-1 text-xs text-slate-500">
                              {new Date(feedback.createdAt).toLocaleString()}
                            </div>
                          </div>
                          <span className={`shrink-0 inline-flex items-center px-2 py-0.5 rounded-none text-xs font-medium border ${getStatusBadge(feedback.status)}`}>
                            {getStatusText(feedback.status)}
                          </span>
                        </div>
                        <div className="mt-2 text-xs text-slate-500">
                          {feedback.adminReply ? (language === 'cn' ? '已回复' : 'Replied') : (language === 'cn' ? '未回复' : 'Unreplied')}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="lg:col-span-2 border border-slate-200 rounded-none bg-white overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-100">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-slate-900">
                        {language === 'cn' ? '反馈详情' : 'Details'}
                      </div>
                      {selectedFeedback && (
                        <div className="mt-1 text-xs text-slate-600">
                          {t('forum.submittedBy') || '提交者'}: {selectedFeedback.username}
                          <span className="mx-2">·</span>
                          {new Date(selectedFeedback.createdAt).toLocaleString()}
                        </div>
                      )}
                    </div>
                    {selectedFeedback && (
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-none text-xs font-medium border ${getStatusBadge(selectedFeedback.status)}`}>
                        {getStatusText(selectedFeedback.status)}
                      </span>
                    )}
                  </div>
                </div>

                {selectedFeedback ? (
                  <div className="p-5">
                    <div className="text-lg font-semibold text-slate-900 break-words">
                      <TranslatedText text={selectedFeedback.title} />
                    </div>
                    <div className="mt-3 text-sm text-slate-800 whitespace-pre-wrap leading-relaxed">
                      <TranslatedText text={selectedFeedback.content} />
                    </div>

                    {selectedFeedback.adminReply && (
                      <div className="mt-5 rounded-none border border-slate-200 bg-slate-50 p-4">
                        <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                          <ShieldCheck className="w-4 h-4" />
                          {t('forum.adminReply') || '管理员回复'}
                        </div>
                        <div className="mt-2 text-sm text-slate-800 whitespace-pre-wrap leading-relaxed">
                          <TranslatedText text={selectedFeedback.adminReply} />
                        </div>
                      </div>
                    )}

                    {!selectedFeedback.adminReply && (
                      <div className="mt-6 border-t border-slate-100 pt-5">
                        <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                          <Reply className="w-4 h-4" />
                          {t('forum.reply') || '回复'}
                        </div>
                        <textarea
                          value={replyData[selectedFeedback.id] || ''}
                          onChange={(e) => setReplyData({ ...replyData, [selectedFeedback.id]: e.target.value })}
                          className="mt-2 w-full px-3 py-2 border border-slate-200 rounded-none text-sm focus:outline-none focus:ring-2 focus:ring-slate-300"
                          rows={5}
                          placeholder={t('forum.replyPlaceholder') || '输入回复...'}
                        />
                        <div className="mt-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                          <div className="flex items-center gap-2">
                            <div className="text-xs text-slate-600">{language === 'cn' ? '状态' : 'Status'}</div>
                            <select
                              value={replyStatusData[selectedFeedback.id] || 'reviewed'}
                              onChange={(e) =>
                                setReplyStatusData({
                                  ...replyStatusData,
                                  [selectedFeedback.id]: e.target.value as 'reviewed' | 'resolved',
                                })
                              }
                              className="px-3 py-2 border border-slate-200 rounded-none text-sm bg-white"
                            >
                              <option value="reviewed">{getStatusText('reviewed')}</option>
                              <option value="resolved">{getStatusText('resolved')}</option>
                            </select>
                          </div>

                          <button
                            onClick={() => handleReply(selectedFeedback.id)}
                            className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-none text-sm hover:bg-emerald-700"
                          >
                            <Send className="w-4 h-4" />
                            {t('forum.reply') || '回复'}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="p-8 text-sm text-slate-600">
                    {language === 'cn' ? '请选择一条反馈查看详情。' : 'Select a feedback to view details.'}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {visibleFeedbacks.map((feedback) => (
                <div key={feedback.id} className="border border-slate-200 rounded-none bg-white overflow-hidden">
                  <div className="p-5">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                      <div className="min-w-0">
                        <div className="flex items-start gap-2">
                          <h3 className="text-lg font-semibold text-slate-900 break-words">
                            <TranslatedText text={feedback.title} />
                          </h3>
                        </div>
                        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
                          <span className="inline-flex items-center gap-1">
                            <User className="w-3.5 h-3.5" />
                            {t('forum.submittedBy') || '提交者'}: {feedback.username}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5" />
                            {new Date(feedback.createdAt).toLocaleString()}
                          </span>
                        </div>
                      </div>

                      <span className={`inline-flex items-center px-2.5 py-1 rounded-none text-xs font-medium border ${getStatusBadge(feedback.status)}`}>
                        {getStatusText(feedback.status)}
                      </span>
                    </div>

                    <div className="mt-4 text-sm text-slate-800 whitespace-pre-wrap leading-relaxed">
                      <TranslatedText text={feedback.content} />
                    </div>

                    {feedback.adminReply && (
                      <div className="mt-5 rounded-none border border-slate-200 bg-slate-50 p-4">
                        <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                          <ShieldCheck className="w-4 h-4" />
                          {t('forum.adminReply') || '管理员回复'}
                        </div>
                        <div className="mt-2 text-sm text-slate-800 whitespace-pre-wrap leading-relaxed">
                          <TranslatedText text={feedback.adminReply} />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
