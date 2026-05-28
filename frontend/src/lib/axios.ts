import axios from 'axios';
import Cookies from 'js-cookie';

// Fallback to localhost if the environment variable isn't set yet
const NEXT_PUBLIC_API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000';

export const api = axios.create({
  baseURL: NEXT_PUBLIC_API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, // Crucial for sending secure HTTP-only cookies/sessions
});

// Request Interceptor: Automatically attach JWT Tokens or CSRF tokens if available
api.interceptors.request.use(
  (config) => {
    // If you use Django's standard session/CSRF token:
    const csrftoken = Cookies.get('csrftoken');
    if (csrftoken && config.headers) {
      config.headers['X-CSRFToken'] = csrftoken;
    }
    
    // If you use JWT tokens stored in localStorage or cookies:
    const token = Cookies.get('token'); 
    if (token && config.headers) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);