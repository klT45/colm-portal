import { httpClient } from './httpClient';

export type MeetingNoticeStatus = 'draft' | 'published' | 'archived';

export interface MeetingNotice {
  id: number;
  titleCn: string;
  titleEn?: string | null;
  title?: string | null;
  summaryCn?: string | null;
  summaryEn?: string | null;
  summary?: string | null;
  contentCn: string;
  contentEn?: string | null;
  content?: string | null;
  meetingTime?: string | null;
  locationCn?: string | null;
  locationEn?: string | null;
  location?: string | null;
  speakerCn?: string | null;
  speakerEn?: string | null;
  speaker?: string | null;
  status: MeetingNoticeStatus;
  isPinned: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
  publishedAt?: string | null;
}

export interface MeetingNoticeRequest {
  titleCn: string;
  titleEn?: string;
  summaryCn?: string;
  summaryEn?: string;
  contentCn: string;
  contentEn?: string;
  meetingTime?: string;
  locationCn?: string;
  locationEn?: string;
  speakerCn?: string;
  speakerEn?: string;
  status?: MeetingNoticeStatus;
  isPinned?: boolean;
  sortOrder?: number;
}

export const meetingNoticeService = {
  listPublic(lang: 'cn' | 'en', limit = 20): Promise<MeetingNotice[]> {
    return httpClient.get<MeetingNotice[]>('/meeting-notices', { lang, limit: String(limit) });
  },

  listAdmin(): Promise<MeetingNotice[]> {
    return httpClient.get<MeetingNotice[]>('/admin/meeting-notices');
  },

  create(data: MeetingNoticeRequest): Promise<MeetingNotice> {
    return httpClient.post<MeetingNotice>('/admin/meeting-notices', data);
  },

  update(id: number, data: MeetingNoticeRequest): Promise<MeetingNotice> {
    return httpClient.put<MeetingNotice>(`/admin/meeting-notices/${id}`, data);
  },

  delete(id: number): Promise<void> {
    return httpClient.delete<void>(`/admin/meeting-notices/${id}`);
  },
};
