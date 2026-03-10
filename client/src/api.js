import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 8000
});

export const getWasteData = async () => {
  const response = await api.get('/waste-data');
  return response.data;
};

export const getSurplusList = async () => {
  const response = await api.get('/surplus-list');
  return response.data;
};

export const uploadSurplusFood = async (payload) => {
  const response = await api.post('/upload-surplus', payload);
  return response.data;
};

export const acceptPickup = async (id, ngoName) => {
  const response = await api.post('/accept-pickup', { id, ngoName });
  return response.data;
};
