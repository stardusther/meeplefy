import axios from 'axios';

// Create an axios instance
const api = axios.create({
  baseURL: `${import.meta.env.VITE_API_URL}/api`, // Base URL of the backend API
});

// Interceptor to add the token to the request headers
api.interceptors.request.use(
  (config) => {
    // Get token from the localStorage
    const token = localStorage.getItem('token');

    // If the token exists, add it to the Authorization header
    if (token) {
      config.headers.Authorization = `Token ${token}`;
    }

    return config;
  },
  (error) => {
    // Handle the error
    return Promise.reject(error);
  }
);

export default api;
