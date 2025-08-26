// src/services/api.js - Fixed version
import axios from 'axios';

// Force the backend URL for development
const API_BASE_URL = 'http://localhost:3002';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  // Add timeout to help with debugging
  timeout: 10000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('adminToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  console.log('Making request to:', config.baseURL + config.url);
  return config;
});

// Add response interceptor for better error handling
api.interceptors.response.use(
  (response) => {
    console.log('API Response:', response.status, response.data);
    return response;
  },
  (error) => {
    console.error('API Error:', error);
    if (error.code === 'ERR_NETWORK') {
      console.error('Network error - check if backend is running on port 5000');
    }
    return Promise.reject(error);
  }
);

export const urlService = {
  shortenUrl: async (originalUrl) => {
    try {
      console.log('Shortening URL:', originalUrl);
      const response = await api.post('/api/shorten', { originalUrl });
      return response.data;
    } catch (error) {
      console.error('Shorten URL error:', error);
      throw error;
    }
  },

  getAllUrls: async () => {
    const response = await api.get('/api/urls');
    return response.data;
  },

  deleteUrl: async (id) => {
    const response = await api.delete(`/api/urls/${id}`);
    return response.data;
  },

  adminLogin: async (password) => {
    const response = await api.post('/api/admin/login', { password });
    return response.data;
  }
};

export default api;