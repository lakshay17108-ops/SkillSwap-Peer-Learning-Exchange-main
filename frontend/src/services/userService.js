import { apiRequest } from './apiClient';

export const userService = {
  getMe: () => apiRequest('/users/me'),
  updateMe: (payload) => apiRequest('/users/me', { method: 'PUT', body: payload }),
  searchUsers: (params = {}) => {
    const search = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && String(value).trim() !== '') {
        search.set(key, String(value).trim());
      }
    });
    const qs = search.toString();
    return apiRequest(`/users/search${qs ? `?${qs}` : ''}`);
  },
  getUserById: (id) => apiRequest(`/users/${id}`),
};
