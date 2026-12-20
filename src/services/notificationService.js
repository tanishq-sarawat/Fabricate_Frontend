import api from './api';

export const getNotifications = async () => {
  const response = await api.get('/api/notifications');
  return response.data;
};

export const markNotificationRead = async (id) => {
  await api.patch(`/api/notifications/${id}/read`);
};

export const clearSelectedNotifications = async (ids) => {
  await api.post('/api/notifications/clear-selected', { ids });
};

export const clearAllNotifications = async () => {
  await api.delete('/api/notifications/all');
};

export default {
  getNotifications,
  markNotificationRead,
  clearSelectedNotifications,
  clearAllNotifications,
};
