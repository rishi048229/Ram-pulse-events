import axios from 'axios';

export const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token to every request automatically
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  if (config.data instanceof FormData) {
    delete config.headers['Content-Type'];
  }
  return config;
});

// Handle 401 globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // The API returns errors as either a string or { message, code, ... }. Normalise to a
    // string in `data.error` (what the pages render) and keep the details in `data.errorInfo`.
    const data = error.response?.data;
    if (data && data.error && typeof data.error === 'object') {
      data.errorInfo = data.error;
      data.error = data.error.message || 'Something went wrong.';
    }
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      // Optionally redirect to login
      if (window.location.pathname.startsWith('/portal')) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

/** Human-readable message for a failed request. */
export const apiError = (err, fallback = 'Something went wrong. Please try again.') =>
  err?.response?.data?.error || (err?.request ? 'Cannot reach the server. Check your connection.' : fallback);

/** Machine-readable error code (e.g. LEAD_QUOTA_EXHAUSTED, DATE_FULL), if the API sent one. */
export const apiErrorCode = (err) => err?.response?.data?.errorInfo?.code || null;

export default api;
