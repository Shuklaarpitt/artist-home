// Centralized configuration for the API
export const API_CONFIG = {
  // Replace this with your actual local PHP server URL
  BASE_URL: import.meta.env.VITE_API_URL || 'http://localhost:8080/api',
  TIMEOUT: 10000,
};

// Map out all your PHP backend routes here so you don't hardcode strings everywhere
export const API_ENDPOINTS = {
  FEED: '/feed',
  UPLOAD: '/upload',
  TIPS: '/tips',
  DASHBOARD: {
    CREATOR: '/dashboard/creator',
    ADMIN: '/dashboard/admin'
  },
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register'
  }
};