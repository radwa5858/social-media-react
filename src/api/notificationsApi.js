import { request } from './client';

export const getNotificationsRequest = () => request('/notifications');

export const getUnreadCountRequest = () => request('/notifications/unread-count');

export const markReadRequest = (notificationId) =>
  request(`/notifications/${notificationId}/read`, { method: 'PATCH' });

export const markAllReadRequest = () =>
  request('/notifications/read-all', { method: 'PATCH' });