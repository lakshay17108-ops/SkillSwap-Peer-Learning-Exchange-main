import { apiRequest } from './apiClient';

export const authService = {
  register: (payload) =>
    apiRequest('/auth/register', { method: 'POST', body: payload, skipAuthRefresh: true }),
  login: (payload) =>
    apiRequest('/auth/login', { method: 'POST', body: payload, skipAuthRefresh: true }),
  refresh: () =>
    apiRequest('/auth/refresh', { method: 'POST', skipAuthRefresh: true }),
  logout: () =>
    apiRequest('/auth/logout', { method: 'POST', skipAuthRefresh: true }),
};
