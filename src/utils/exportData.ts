import data from '../data/export_complet_2026-04-19.json';

/**
 * Simple utility to extract sections from the exported JSON.
 * Adjust the keys according to the actual structure of your export.
 */
export const getPatients = () => {
  return (data as any).patients || [];
};

export const getInvoices = () => {
  return (data as any).invoices || [];
};

export const getPrestations = () => {
  return (data as any).prestations || [];
};

export const getAbsences = () => {
  return (data as any).absences || [];
};
