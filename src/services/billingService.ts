import api from './api';

export const getInvoices = async () => {
  const response = await api.get('/billing/invoices');
  return response.data;
};

export const getAvances = async () => {
  const response = await api.get('/billing/avances');
  return response.data;
};

export const getDaycare = async () => {
  const response = await api.get('/billing/daycare');
  return response.data;
};

export const generateTarmedXML = async () => {
  const response = await api.post('/billing/tarmed-xml');
  return response.data;
};
