import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

const api = axios.create({
  baseURL: `${API_URL}/api`,
  headers: {
    'Content-Type': 'application/json'
  }
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  getProfile: () => api.get('/auth/profile')
};

export const chatAPI = {
  createConversation: (title) => api.post('/chat/conversations', { title }),
  getConversations: () => api.get('/chat/conversations'),
  getMessages: (conversationId) => api.get(`/chat/conversations/${conversationId}/messages`),
  sendMessage: (conversationId, content) => api.post('/chat/messages', { conversationId, content }),
  deleteConversation: (conversationId) => api.delete(`/chat/conversations/${conversationId}`)
};

export const analyticsAPI = {
  getDashboardStats: () => api.get('/analytics/dashboard'),
  getMiningStats: () => api.get('/analytics/mining'),
  getMessageAnalytics: (params) => api.get('/analytics/messages', { params }),
  getProductionTrends: (params) => api.get('/analytics/production', { params })
};

export default api;
