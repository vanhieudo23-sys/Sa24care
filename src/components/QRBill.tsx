import React from 'react';
import { QrCode, Download, Printer, X } from 'lucide-react';
import './QRBill.css';

interface QRBillProps {
  onClose: () => void;
  patientName: string;
  amount: string;
}

const QRBill: React.FC<QRBillProps> = ({ onClose, patientName, amount }) => {
  return (
    <div className="qr-bill-overlay">
      <div className="qr-bill-modal">
        <header className="modal-header">
          <h3>Aperçu de la Facture QR</h3>
          <div className="header-actions">
            <button className="icon-btn"><Printer size={18} /></button>
            <button className="icon-btn"><Download size={18} /></button>
            <button className="icon-btn close" onClick={onClose}><X size={20} /></button>
          </div>
        </header>
        
        <div className="qr-bill-document">
          <div className="bill-top-content">
            <div className="bill-header">
              <div className="bill-company">
                <strong>Soins & Accompagnement 24 Sàrl</strong>
                <p>Route Principale 45<br />2732 Reconvilier</p>
              </div>
              <div className="bill-meta">
                <p>Facture N°: <strong>FAC-2026-001</strong></p>
                <p>Date: <strong>19.04.2026</strong></p>
              </div>
            </div>

            <div className="bill-recipient">
              <p>Destinataire:</p>
              <strong>{patientName}</strong>
              <p>Rue du Village 5<br />2732 Reconvilier</p>
            </div>
          </div>

          <div className="bill-qr-section">
            <div className="qr-receipt">
              <div className="receipt-part">
                <strong>Récépissé</strong>
                <p>Compte / Payable à</p>
                <span>CH45 0000 1111 2222 3333 4</span>
                <p>Référence</p>
                <span>21 00000 00000 28131 60000 00004</span>
                <p>Payable par</p>
                <span>{patientName}</span>
                <div className="receipt-amount">
                  <div><p>Monnaie</p><span>CHF</span></div>
                  <div><p>Montant</p><span>{amount}</span></div>
                </div>
              </div>
            </div>

            <div className="qr-payment-part">
              <div className="qr-main">
                <div className="qr-code-placeholder">
                  <QrCode size={120} />
                  <div className="swiss-cross">+</div>
                </div>
                <div className="qr-info">
                  <p>Compte / Payable à</p>
                  <span>CH45 0000 1111 2222 3333 4</span>
                  <p>Référence</p>
                  <span>21 00000 00000 28131 60000 00004</span>
                  <p>Informations supplémentaires</p>
                  <span>Prestations de soins - Mars 2026</span>
                </div>
              </div>
              <div className="qr-amount-payer">
                <div className="qr-amount">
                  <div><p>Monnaie</p><span>CHF</span></div>
                  <div><p>Montant</p><span>{amount}</span></div>
                </div>
                <div className="qr-payer">
                  <p>Payable par</p>
                  <span>{patientName}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QRBill;
