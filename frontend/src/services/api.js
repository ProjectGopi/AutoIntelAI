import axios from 'axios';

const API_URL = 'http://localhost:8000';

const api = axios.create({
  baseURL: API_URL,
});

export const getCars = async (filters = {}) => {
  const response = await api.get('/cars/', { params: filters });
  return response.data;
};

export const searchCars = async (query) => {
  const response = await api.post('/search/', { query });
  return response.data;
};

export const intelligentSearchCars = async (query) => {
  const response = await api.post('/search/ai', { query });
  return response.data;
};

export const getRecommendations = async (preferences) => {
  const response = await api.post('/recommendations/', preferences);
  return response.data;
};

export const compareCars = async (carIds) => {
  const response = await api.post('/compare/', { car_ids: carIds });
  return response.data;
};

export const predictPrice = async (carId, yearsOld) => {
  const response = await api.post('/ml/price-prediction', { car_id: carId, years_old: yearsOld });
  return response.data;
};

export const estimateOwnershipCost = async (carId, annualKm, years) => {
  const response = await api.post('/ml/ownership-cost', { car_id: carId, annual_km: annualKm, years: years });
  return response.data;
};

export default api;
