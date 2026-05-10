import api from './api';

export const getStaff = async (params?: any) => {
  const { data } = await api.get('/staff', { params });
  return data;
};

export const getStaffById = async (id: string) => {
  const { data } = await api.get(`/staff/${id}`);
  return data;
};

export const createStaff = async (staff: any) => {
  const { data } = await api.post('/staff', staff);
  return data;
};

export const updateStaff = async (id: string, updates: any) => {
  const { data } = await api.put(`/staff/${id}`, updates);
  return data;
};
