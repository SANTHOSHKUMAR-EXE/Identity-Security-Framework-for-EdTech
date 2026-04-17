import axios from 'axios';

const API_URL = '/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('auth-storage');
  if (token) {
    const parsed = JSON.parse(token);
    if (parsed.state?.token) {
      config.headers.Authorization = `Bearer ${parsed.state.token}`;
    }
  }
  return config;
});

export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout')
};

export const mfaAPI = {
  setup: (data) => api.post('/mfa/setup', data),
  verify: (data) => api.post('/mfa/verify', data),
  disable: () => api.post('/mfa/disable')
};

export const userAPI = {
  getMe: () => api.get('/users/me'),
  getAll: () => api.get('/users'),
  update: (id, data) => api.put(`/users/${id}`, data)
};

export const blockchainAPI = {
  record: (data) => api.post('/blockchain/record', data),
  verify: (recordId) => api.get(`/blockchain/verify/${recordId}`),
  getHistory: (userId) => api.get(`/blockchain/history/${userId}`)
};

export const profileAPI = {
  changePassword: (data) => api.post('/profile/change-password', data),
  uploadPicture: (data) => api.post('/profile/upload-picture', data),
  deletePicture: () => api.delete('/profile/delete-picture'),
  getActivityLogs: (limit) => api.get(`/profile/activity-logs?limit=${limit || 50}`),
  getSessions: () => api.get('/profile/sessions'),
  deleteSession: (sessionId) => api.delete(`/profile/sessions/${sessionId}`),
  deleteAllSessions: () => api.delete('/profile/sessions')
};

export default api;
