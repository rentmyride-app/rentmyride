import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json'
  }
});

// Intercept requests to add Authorization header
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('rentmyride_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Intercept responses for auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Clear token if invalid/expired and not already on login
      if (window.location.pathname !== '/login') {
        localStorage.removeItem('rentmyride_token');
        localStorage.removeItem('rentmyride_user');
      }
    }
    return Promise.reject(error);
  }
);

export default api;
