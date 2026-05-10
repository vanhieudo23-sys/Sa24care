import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

export const COMPANY_INFO = {
  name: 'Soins & Accompagnement 24 SA',
  address: 'Rue de l\'Envers 19',
  postalCode: '2605 Sonceboz',
  city: '2605 Sonceboz',
  country: 'Suisse',
  fullAddress: 'Rue de l\'Envers 19, 2605 Sonceboz, Suisse',
  tel: '+41 79 952 41 22',
  email: 'admin@sa24care.ch',
  ide: 'CHE-123.456.789 TVA',
};

export const formatCHF = (amount: number): string => {
  return `CHF ${amount.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, "'")}`;
};

export const formatSwissDate = (date: Date | string): string => {
  const d = typeof date === 'string' ? new Date(date) : date;
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  return `${day}.${month}.${d.getFullYear()}`;
};

export const addSA24Header = (doc: jsPDF, startY = 20) => {
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text(COMPANY_INFO.name, 20, startY);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text(COMPANY_INFO.address, 20, startY + 6);
  doc.text(COMPANY_INFO.city, 20, startY + 11);
  doc.text(COMPANY_INFO.country, 20, startY + 16);
  doc.text(`Tél: ${COMPANY_INFO.tel}`, 20, startY + 21);
  doc.text(`Email: ${COMPANY_INFO.email}`, 20, startY + 26);
  doc.text(`IDE: ${COMPANY_INFO.ide}`, 20, startY + 31);
  return startY + 40;
};

export const addSA24Footer = (doc: jsPDF) => {
  const pageH = doc.internal.pageSize.height;
  doc.setFontSize(7);
  doc.setFont('helvetica', 'normal');
  doc.text(`${COMPANY_INFO.name} | ${COMPANY_INFO.address}, ${COMPANY_INFO.city} | Tél: ${COMPANY_INFO.tel} | ${COMPANY_INFO.email}`, 20, pageH - 10);
};

export const addPDFTitle = (doc: jsPDF, title: string, y: number): number => {
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text(title, 20, y);
  doc.setDrawColor(27, 60, 53);
  doc.setLineWidth(0.5);
  doc.line(20, y + 3, 190, y + 3);
  return y + 10;
};

export const exportCSV = (data: Record<string, any>[], filename: string, columns: string[]) => {
  const header = columns.join(';');
  const rows = data.map((row) =>
    columns
      .map((col) => {
        const val = row[col] ?? '';
        return typeof val === 'string' && (val.includes(';') || val.includes('"'))
          ? `"${val.replace(/"/g, '""')}"`
          : val;
      })
      .join(';')
  );
  const csv = '\ufeff' + [header, ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
  URL.revokeObjectURL(link.href);
};
