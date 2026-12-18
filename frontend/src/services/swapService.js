import { apiRequest } from './apiClient';

export const swapService = {
  createSwap: (payload) => apiRequest('/swaps', { method: 'POST', body: payload }),
  getIncoming: () => apiRequest('/swaps/incoming'),
  getOutgoing: () => apiRequest('/swaps/outgoing'),
  acceptSwap: (id) => apiRequest(`/swaps/${id}/accept`, { method: 'PATCH' }),
  rejectSwap: (id) => apiRequest(`/swaps/${id}/reject`, { method: 'PATCH' }),
  completeSwap: (id) => apiRequest(`/swaps/${id}/complete`, { method: 'PATCH' }),
  cancelSwap: (id) => apiRequest(`/swaps/${id}/cancel`, { method: 'PATCH' }),
};
