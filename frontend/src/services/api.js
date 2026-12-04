import axios from 'axios';

const isLocalhost =
  typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

const PROD_BACKEND_URL = 'https://spark-watch-eta.vercel.app';
const LOCAL_BACKEND_URL = 'http://localhost:5000';

const stripTrailingSlash = (url) => (url ? url.replace(/\/+$/, '') : '');

export const SOCKET_URL =
  stripTrailingSlash(import.meta.env.VITE_SOCKET_URL) ||
  (isLocalhost ? LOCAL_BACKEND_URL : PROD_BACKEND_URL);

export const IS_SERVERLESS_BACKEND = SOCKET_URL.includes('vercel.app');

export const API_BASE_URL =
  stripTrailingSlash(import.meta.env.VITE_API_URL) || `${SOCKET_URL}/api`;

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to attach JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('sparkwatch_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor to handle 401 unauthorized
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('sparkwatch_token');
      localStorage.removeItem('sparkwatch_user');
      // Redirect to login if not already there
      if (!window.location.pathname.includes('/login') && !window.location.pathname.includes('/register')) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
