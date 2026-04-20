import React, { useState } from 'react';
import Layout from '../components/Layout';
import InvoicePreview from '../components/InvoicePreview';
import TransferDossierPreview from '../components/TransferDossierPreview';
import CareContractPreview from '../components/CareContractPreview';
import { FileText, ArrowRight, Printer, Download, Eye } from 'lucide-react';
import './DocumentTest.css';

const DocumentTest = () => {
  const [activeDoc, setActiveDoc] = useState('invoice');

  const mockData = {
    patient: { 
      firstName: 'Janine', 
      lastName: 'Houmard', 
      birthDate: '15.05.1942', 
      address: 'Avenue de la Gare 5', 
      zip: '1003', 
      city: 'Lausanne',
      avs: '756.1234.5678.90',
      diagnostics: 'Insuffisance cardiaque stade III, Diabète type 2, Risque de chute élevé.'
    },
    invoice: {
      invoiceNumber: '2026-0042',
      date: '19.04.2026',
      items: [
        { description: 'Évaluation initiale (OPAS A)', code: '7.1', quantity: 1, unit: 'h', price: 76.90, amount: 76.90 },
        { description: 'Soins de base (OPAS C)', code: '7.3', quantity: 12, unit: 'h', price: 52.60, amount: 631.20 }
      ],
      total: 708.10
    },
    transfer: {
      reason: 'Décompensation cardiaque, besoin de surveillance hospitalière.',
      destination: 'CHUV - Service de Cardiologie',
      dateTime: '19.04.2026 - 10:30'
    }
  };

  return (
    <Layout title="Tests de Documents Officiels">
      <div className="doc-test-page">
        <aside className="doc-selector-sidebar">
           <h3>Aperçus Disponibles</h3>
           <button className={activeDoc === 'invoice' ? 'active' : ''} onClick={() => setActiveDoc('invoice')}>
             <FileText size={18}/> Facture QR Suisse
           </button>
           <button className={activeDoc === 'transfer' ? 'active' : ''} onClick={() => setActiveDoc('transfer')}>
             <FileText size={18}/> Dossier de Transfert
           </button>
           <button className={activeDoc === 'contract' ? 'active' : ''} onClick={() => setActiveDoc('contract')}>
             <FileText size={18}/> Contrat de Soins
           </button>
           
           <div className="doc-actions-box">
              <button className="primary-btn w-full" onClick={() => window.print()}>
                <Printer size={18}/> Imprimer / PDF
              </button>
           </div>
        </aside>

        <main className="doc-preview-area">
           <div className="preview-container">
              {activeDoc === 'invoice' && (
                <InvoicePreview 
                  invoiceNumber={mockData.invoice.invoiceNumber}
                  date={mockData.invoice.date}
                  client={mockData.patient}
                  items={mockData.invoice.items}
                  total={mockData.invoice.total}
                />
              )}
              {activeDoc === 'transfer' && (
                <TransferDossierPreview 
                  patient={mockData.patient}
                  transferDetails={mockData.transfer}
                />
              )}
              {activeDoc === 'contract' && (
                <CareContractPreview 
                  patient={mockData.patient}
                />
              )}
           </div>
        </main>
      </div>
    </Layout>
  );
};

export default DocumentTest;
