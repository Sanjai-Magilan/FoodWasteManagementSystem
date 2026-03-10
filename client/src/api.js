import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

const AUTH_STORAGE_KEY = 'sfwm_auth';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000
});

api.interceptors.request.use((config) => {
  const raw = localStorage.getItem(AUTH_STORAGE_KEY);
  if (!raw) {
    return config;
  }

  try {
    const parsed = JSON.parse(raw);
    if (parsed.token) {
      config.headers.Authorization = `Bearer ${parsed.token}`;
    }
  } catch {
    // Ignore malformed local storage data.
  }

  return config;
});

export const authLogin = async (payload) => {
  const response = await api.post('/auth/login', payload);
  return response.data;
};

export const authRegister = async (payload) => {
  const response = await api.post('/auth/register', payload);
  return response.data;
};

export const getDashboardSummary = async () => {
  const response = await api.get('/dashboard/summary');
  return response.data;
};

export const uploadFood = async (payload) => {
  const response = await api.post('/food/upload', payload);
  return response.data;
};

export const getFoodList = async () => {
  const response = await api.get('/food/list');
  return response.data;
};

export const requestPickup = async (supplierId, pickupTime) => {
  const response = await api.post('/pickup/request', {
    supplier_id: supplierId,
    pickup_time: pickupTime
  });
  return response.data;
};

export const getPickupHistory = async () => {
  const response = await api.get('/pickup/history');
  return response.data;
};

export const getReport = async (period, format = 'json') => {
  const response = await api.get(`/reports/${period}`, {
    params: { format },
    responseType: format === 'json' ? 'json' : 'blob'
  });
  return response.data;
};

export const getAdminUsers = async () => {
  const response = await api.get('/admin/users');
  return response.data;
};

export const getAdminActivity = async () => {
  const response = await api.get('/admin/activity');
  return response.data;
};
