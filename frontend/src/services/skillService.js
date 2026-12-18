import { apiRequest } from './apiClient';

export const skillService = {
  listSkills: (params = {}) => {
    const search = new URLSearchParams();
    if (params.category) search.set('category', params.category);
    if (params.q) search.set('q', params.q);
    const qs = search.toString();
    return apiRequest(`/skills${qs ? `?${qs}` : ''}`, { skipAuthRefresh: true });
  },
  createSkill: (payload) => apiRequest('/skills', { method: 'POST', body: payload }),
};
