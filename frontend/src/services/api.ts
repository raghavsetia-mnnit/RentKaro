import axios, { AxiosInstance, AxiosError } from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Create axios instance with default config
export const apiClient: AxiosInstance = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, // Send credentials with requests
});

// Add request interceptor to include token
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('authToken');
      localStorage.removeItem('currentUser');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (email: string, password: string) =>
    apiClient.post('/auth/login', { email, password }),
  
  register: (data: {
    name: string;
    email: string;
    password: string;
    phone: string;
    longitude: number;
    latitude: number;
    address: string;
    city?: string;
    state?: string;
    zipcode?: string;
  }) => apiClient.post('/auth/register', data),
  
  getCurrentUser: () => apiClient.get('/auth/me'),
  
  updateProfile: (data: any) => apiClient.put('/auth/profile', data),
};

// Items API
export const itemsAPI = {
  getAllItems: () => apiClient.get('/items/all'),
  
  getItemById: (id: string) => apiClient.get(`/items/${id}`),
  
  getItemsByOwner: (userId: string) => apiClient.get(`/items/owner/${userId}`),
  
  searchNearby: (longitude: number, latitude: number, radius: number = 10) =>
    apiClient.get('/items/search', {
      params: { longitude, latitude, radius },
    }),
  
  createItem: (formData: FormData) =>
    apiClient.post('/items/create', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  
  updateItem: (id: string, formData: FormData) =>
    apiClient.put(`/items/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  
  deleteItem: (id: string) => apiClient.delete(`/items/${id}`),
  
  deleteImage: (publicId: string) =>
    apiClient.post('/items/image/delete', { publicId }),
};

// Bookings API
export const bookingsAPI = {
  getAllBookings: () => apiClient.get('/bookings'),
  
  getBookingById: (id: string) => apiClient.get(`/bookings/${id}`),
  
  getUserBookings: (userId: string) => apiClient.get(`/bookings/user/${userId}`),
  
  createBooking: (data: any) => apiClient.post('/bookings/create', data),
  
  updateBookingStatus: (id: string, status: string) =>
    apiClient.put(`/bookings/${id}/status`, { status }),
  
  cancelBooking: (id: string) => apiClient.post(`/bookings/${id}/cancel`, {}),
};

// Messages API
export const messagesAPI = {
  getConversations: () => apiClient.get('/messages/conversations'),
  
  getMessages: (conversationId: string) =>
    apiClient.get(`/messages/conversation/${conversationId}`),
  
  sendMessage: (data: any) => apiClient.post('/messages/send', data),
  
  createConversation: (recipientId: string) =>
    apiClient.post('/messages/conversation/create', { recipientId }),
};

export default apiClient;
