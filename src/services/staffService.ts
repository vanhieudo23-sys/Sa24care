import api from './api';

export const getStaff = async () => {
  const response = await api.get('/staff');
  return response.data;
};

export const createStaff = async (staffData: any) => {
  const response = await api.post('/staff', staffData);
  return response.data;
};

export const deleteStaff = async (id: string) => {
  const response = await api.delete(`/staff/${id}`);
  return response.data;
};
