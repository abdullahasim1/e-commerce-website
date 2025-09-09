import { apiRequest } from './client';

export const accountApi = {
  orders: (token) => apiRequest('/api/account/orders', { token }),
  createOrder: (payload, token) => apiRequest('/api/account/orders', { method: 'POST', body: payload, token }),
  wishlist: (token) => apiRequest('/api/account/wishlist', { token }),
  addresses: (token) => apiRequest('/api/account/addresses', { token }),
  paymentMethods: (token) => apiRequest('/api/account/payment-methods', { token }),
  adminListUsers: (token) => apiRequest('/api/account/admin/users', { token }),
  adminGetUser: (id, token) => apiRequest(`/api/account/admin/users/${id}`, { token }),
};


