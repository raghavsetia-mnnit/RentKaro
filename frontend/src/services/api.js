import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle unauthorized responses
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth Services
export const authService = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getCurrentUser: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data),
};

// Item Services
export const itemService = {
  createItem: (data) => api.post('/items/create', data, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  getAllItems: (params) => api.get('/items/all', { params }),
  getItemById: (id) => api.get(`/items/${id}`),
  updateItem: (id, data) => api.put(`/items/${id}`, data, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  deleteItem: (id) => api.delete(`/items/${id}`),
  searchNearby: (params) => api.get('/items/search', { params }),
  getItemsByOwner: (userId) => api.get(`/items/owner/${userId}`),
  deleteImage: (data) => api.post('/items/image/delete', data),
};

export default api;
