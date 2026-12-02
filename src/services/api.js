import axios from 'axios';
import Echo from 'laravel-echo';
import Pusher from 'pusher-js';

// Tự động lấy IP hiện tại mà người dùng đang truy cập trên thanh địa chỉ (vd: 192.168.x.x hoặc localhost)
const currentHostname = window.location.hostname;

let apiUrl = import.meta.env.VITE_API_BASE_URL;
if (apiUrl && apiUrl.includes('localhost')) {
  apiUrl = apiUrl.replace('localhost', currentHostname);
}

let reverbHost = import.meta.env.VITE_REVERB_HOST;
if (reverbHost === 'localhost') {
  reverbHost = currentHostname;
}

const api = axios.create({
  baseURL: apiUrl,
  headers: {
    'Accept': 'application/json',
    'Content-Type': 'application/json',
  },
});

// Axios Interceptor để tự động gắn Token vào mọi request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    if (window.Echo && window.Echo.connector?.pusher?.connection?.socket_id) {
      config.headers['X-Socket-ID'] = window.Echo.connector.pusher.connection.socket_id;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

window.Pusher = Pusher;
window.axios = api; // Expose to window so Laravel Echo uses it automatically for channel auth

window.Echo = new Echo({
  broadcaster: 'reverb',
  key: import.meta.env.VITE_REVERB_APP_KEY,
  wsHost: reverbHost,
  wsPort: import.meta.env.VITE_REVERB_PORT ?? 8080,
  wssPort: import.meta.env.VITE_REVERB_PORT ?? 8080,
  forceTLS: (import.meta.env.VITE_REVERB_SCHEME === 'https'),
  disableStats: true,
  enabledTransports: ['ws', 'wss'],
  authorizer: (channel, options) => {
    return {
      authorize: (socketId, callback) => {
        // Remove /api from the base URL since broadcasting/auth is usually at the root domain
        const baseUrl = apiUrl.replace(/\/api\/?$/, '');
        api.post(`${baseUrl}/broadcasting/auth`, {
            socket_id: socketId,
            channel_name: channel.name
        })
        .then(response => {
            callback(false, response.data);
        })
        .catch(error => {
            callback(true, error);
        });
      }
    };
  },
});

export const getFileUrl = (url) => {
  if (!url) return '';
  const baseUrl = apiUrl.replace(/\/api\/?$/, '');
  if (url.includes('/storage/')) {
    const path = url.substring(url.indexOf('/storage/'));
    return `${baseUrl}${path}`;
  }
  if (url.startsWith('storage/')) {
    return `${baseUrl}/${url}`;
  }
  return url;
};

export default api;
