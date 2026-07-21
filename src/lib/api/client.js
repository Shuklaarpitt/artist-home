import axios from 'axios';

export const apiClient = axios.create({
  // Reads your live URL from Vercel, or defaults to localhost for development
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api',
});

// 1. Automatically attach the token to every request
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('artist_auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// 2. Automatically extract the data object so your existing components don't break
apiClient.interceptors.response.use(
  (response) => response.data,
  (error) => Promise.reject(error)
);