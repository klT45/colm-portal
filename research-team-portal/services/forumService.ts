import { httpClient } from './httpClient';

export interface Feedback {
  id: number;
  userId: number;
  username: string;
  title: string;
  content: string;
  status: 'pending' | 'reviewed' | 'resolved';
  adminReply?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateFeedbackRequest {
  title: string;
  content: string;
}

export interface ReplyFeedbackRequest {
  adminReply: string;
  status?: string;
}

export const forumService = {
  async createFeedback(data: CreateFeedbackRequest): Promise<Feedback> {
    return httpClient.post<Feedback>('/internal/forum/feedbacks', data);
  },

  async getMyFeedbacks(): Promise<Feedback[]> {
    return httpClient.get<Feedback[]>('/internal/forum/feedbacks/my');
  },

  async getAllFeedbacks(): Promise<Feedback[]> {
    return httpClient.get<Feedback[]>('/internal/forum/feedbacks/all');
  },

  async replyFeedback(id: number, data: ReplyFeedbackRequest): Promise<Feedback> {
    return httpClient.put<Feedback>(`/internal/forum/feedbacks/${id}/reply`, data);
  },
};
