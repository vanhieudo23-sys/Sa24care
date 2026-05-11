import api from './api';

export const getUsers = async (params?: { search?: string; role?: string }) => {
  const { data } = await api.get('/users', { params });
  return data;
};

export const getUserStats = async () => {
  const { data } = await api.get('/users/stats');
  return data;
};

export const createUser = async (user: { email: string; password: string; name: string; role: string }) => {
  const { data } = await api.post('/users', user);
  return data;
};

export const updateUser = async (id: string, updates: { email?: string; name?: string; role?: string; password?: string }) => {
  const { data } = await api.put(`/users/${id}`, updates);
  return data;
};

export const deleteUser = async (id: string) => {
  const { data } = await api.delete(`/users/${id}`);
  return data;
};

export const resetUserPassword = async (id: string, password: string) => {
  const { data } = await api.post(`/users/${id}/reset-password`, { password });
  return data;
};
