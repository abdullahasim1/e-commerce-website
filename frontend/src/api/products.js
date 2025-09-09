import { apiRequest } from './client';

export const productsApi = {
  list: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return apiRequest(`/api/products${qs ? `?${qs}` : ''}`);
  },
  get: (id) => apiRequest(`/api/products/${id}`),
  create: (payload, token) => apiRequest('/api/products', { method: 'POST', body: payload, token }),
  update: (id, payload, token) => apiRequest(`/api/products/${id}`, { method: 'PUT', body: payload, token }),
  delete: (id, token) => apiRequest(`/api/products/${id}`, { method: 'DELETE', token }),
};

export const uploadApi = {
  uploadImage: (file, token) => {
    const form = new FormData();
    form.append('file', file);
    return apiRequest('/api/uploads', { method: 'POST', body: form, token });
  }
};


