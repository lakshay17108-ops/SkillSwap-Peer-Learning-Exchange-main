const API_BASE = import.meta.env.VITE_API_URL || '/api';

let accessToken = null;
let refreshPromise = null;
let unauthorizedHandler = null;

export const setAccessToken = (token) => {
  accessToken = token || null;
};

export const getAccessToken = () => accessToken;

export const setUnauthorizedHandler = (handler) => {
  unauthorizedHandler = handler;
};

const refreshAccessToken = async () => {
  if (!refreshPromise) {
    refreshPromise = fetch(`${API_BASE}/auth/refresh`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
    })
      .then(async (res) => {
        const payload = await res.json().catch(() => ({}));
        if (!res.ok || !payload?.data?.accessToken) {
          throw new Error(payload?.message || 'Session expired');
        }
        accessToken = payload.data.accessToken;
        return payload.data;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
};

export const apiRequest = async (path, options = {}, _retried = false) => {
  const { method = 'GET', body, headers = {}, skipAuthRefresh = false } = options;

  const requestHeaders = {
    ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
    ...headers,
  };

  if (accessToken) {
    requestHeaders.Authorization = `Bearer ${accessToken}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    method,
    headers: requestHeaders,
    credentials: 'include',
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });

  const payload = await response.json().catch(() => ({}));

  if (
    response.status === 401 &&
    !_retried &&
    !skipAuthRefresh &&
    !path.startsWith('/auth/login') &&
    !path.startsWith('/auth/register') &&
    !path.startsWith('/auth/refresh')
  ) {
    try {
      await refreshAccessToken();
      return apiRequest(path, options, true);
    } catch {
      accessToken = null;
      if (unauthorizedHandler) {
        unauthorizedHandler();
      }
      throw new Error(payload?.message || 'Your session has expired. Please log in again.');
    }
  }

  if (!response.ok) {
    const error = new Error(payload?.message || 'Request failed');
    error.status = response.status;
    error.details = payload?.details;
    throw error;
  }

  return payload;
};

export { refreshAccessToken };
