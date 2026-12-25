import { httpClient } from './httpClient';

export interface MailTemplate {
  id: number;
  code: string;
  name: string;
  subject: string;
  body: string;
  enabled: boolean;
  updatedAt?: string | null;
}

export interface MailTemplateRequest {
  name?: string;
  subject?: string;
  body?: string;
  enabled?: boolean;
}

export interface SiteMail {
  id: number;
  templateCode?: string | null;
  relatedType?: string | null;
  relatedId?: number | null;
  subject: string;
  body: string;
  isRead: boolean;
  createdAt: string;
}

export const mailService = {
  listMyMails(): Promise<SiteMail[]> {
    return httpClient.get<SiteMail[]>('/mails');
  },

  unreadCount(): Promise<{ unreadCount: number }> {
    return httpClient.get<{ unreadCount: number }>('/mails/unread-count');
  },

  getMail(id: number): Promise<SiteMail> {
    return httpClient.get<SiteMail>(`/mails/${id}`);
  },

  markAllRead(): Promise<void> {
    return httpClient.post<void>('/mails/read-all');
  },

  listTemplates(): Promise<MailTemplate[]> {
    return httpClient.get<MailTemplate[]>('/admin/mail-templates');
  },

  updateTemplate(id: number, data: MailTemplateRequest): Promise<MailTemplate> {
    return httpClient.put<MailTemplate>(`/admin/mail-templates/${id}`, data);
  },
};
