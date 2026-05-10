import api from './api';

export const getPlanningStaff = async (params?: any) => {
  const response = await api.get('/planning/staff', { params });
  return response.data;
};

export const getTours = async () => {
  const response = await api.get('/planning/tours');
  return response.data;
};

export const assignShift = async (staffId: string, tourId: string, date: string) => {
  const response = await api.post('/planning/shifts', { staffId, tourId, date });
  return response.data;
};
