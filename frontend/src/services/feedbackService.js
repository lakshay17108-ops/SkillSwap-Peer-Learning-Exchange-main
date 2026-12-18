import { apiRequest } from './apiClient';

export const feedbackService = {
  submitFeedback: (payload) => apiRequest('/feedback', { method: 'POST', body: payload }),
  getFeedbackByUser: (userId) => apiRequest(`/feedback/user/${userId}`),
};
