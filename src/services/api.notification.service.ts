import { apiClient } from './api.client';

export interface NotificationData {
  title?: string;
  message?: string;
  action_url?: string;
  [key: string]: any;
}

export interface Notification {
  id: string;
  type: string;
  notifiable_type: string;
  notifiable_id: number;
  data: NotificationData;
  read_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface NotificationResponse {
  success: boolean;
  data: {
    data: Notification[];
    current_page: number;
    last_page: number;
    total: number;
    per_page: number;
  };
  unread_count: number;
}

export const notificationService = {
  /**
   * Get paginated notifications
   */
  getNotifications: async (page = 1) => {
    const response = await apiClient.get<NotificationResponse>(`/notifications?page=${page}`);
    return response.data;
  },

  /**
   * Get unread notifications count
   */
  getUnreadCount: async () => {
    const response = await apiClient.get<{ success: boolean; count: number }>('/notifications/unread-count');
    return response.data;
  },

  /**
   * Mark a notification as read
   */
  markAsRead: async (id: string) => {
    const response = await apiClient.put<{ success: boolean; message: string; unread_count: number }>(`/notifications/${id}/read`);
    return response.data;
  },

  /**
   * Mark all notifications as read
   */
  markAllAsRead: async () => {
    const response = await apiClient.put<{ success: boolean; message: string; unread_count: number }>('/notifications/read-all');
    return response.data;
  },

  /**
   * Delete a notification
   */
  deleteNotification: async (id: string) => {
    const response = await apiClient.delete<{ success: boolean; message: string; unread_count: number }>(`/notifications/${id}`);
    return response.data;
  }
};
