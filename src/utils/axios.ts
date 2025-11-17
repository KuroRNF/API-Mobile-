import axios from 'axios';

// Base URL
const api = axios.create({
  baseURL: 'http://localhost:3000/'
});

// Request Interceptor - Tambahkan token ke setiap request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
      console.log('🔑 Token attached to request');
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response Interceptor - Handle error token expired
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response) {
      if (error.response.status === 401) {
        // Token invalid atau expired
        console.log('❌ Token expired or invalid, redirecting to login');
        localStorage.removeItem('token');
        localStorage.removeItem('user');

        // Redirect ke login
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;