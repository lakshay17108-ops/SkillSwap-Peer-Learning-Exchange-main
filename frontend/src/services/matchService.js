import { apiRequest } from './apiClient';

export const matchService = {
  getPerfectMatches: () => apiRequest('/matches/perfect'),
};
