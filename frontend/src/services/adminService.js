import { apiRequest } from './apiClient';

export const adminService = {
  listUsers: (params = {}) => {
    const search = new URLSearchParams();
    if (params.q) search.set('q', params.q);
    if (params.role) search.set('role', params.role);
    const qs = search.toString();
    return apiRequest(`/admin/users${qs ? `?${qs}` : ''}`);
  },
  getStats: () => apiRequest('/admin/stats'),
  deleteUser: (id) => apiRequest(`/admin/users/${id}`, { method: 'DELETE' }),
};
