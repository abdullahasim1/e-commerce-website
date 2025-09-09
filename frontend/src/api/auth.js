import { apiRequest } from './client';

export const authApi = {
  register: (payload) => apiRequest('/api/auth/register', { method: 'POST', body: payload }),
  login: (payload) => apiRequest('/api/auth/login', { method: 'POST', body: payload }),
  me: (token) => apiRequest('/api/auth/me', { token }),
  updateMe: (payload, token) => apiRequest('/api/auth/me', { method: 'PUT', body: payload, token }),
  sendVerification: (token) => apiRequest('/api/auth/send-verification', { method: 'POST', token }),
  verifyEmail: (code) => apiRequest('/api/auth/verify-email', { method: 'POST', body: { code } }),
  adminEnabled: () => apiRequest('/api/auth/admin-enabled'),
  adminLogin: (credentials) => apiRequest('/api/auth/admin-login', { method: 'POST', body: credentials }),
};


