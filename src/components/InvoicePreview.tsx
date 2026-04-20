import React from 'react';
import { Scissors } from 'lucide-react';
import './InvoicePreview.css';

interface InvoiceProps {
  invoiceNumber: string;
  date: string;
  client: any;
  items: any[];
  total: number;
}

const InvoicePreview: React.FC<InvoiceProps> = ({ invoiceNumber, date, client, items, total }) => {
  return (
    <div className="invoice-document">
      {/* Top Header */}
      <header className="invoice-header">
        <div className="company-info">
          <Logo size="medium" variant="standard" />
          <p>Rue de l'Envers 19<br />2605 Sonceboz-Sombeval<br />Tél. +41 79 952 41 22<br />infos@soins-accompagnement24.ch</p>
        </div>
        <div className="recipient-info">
          <p>Monsieur/Madame<br /><strong>{client.lastName} {client.firstName}</strong><br />{client.address}<br />{client.zip} {client.city}</p>
        </div>
      </header>

      {/* Invoice Details */}
      <div className="invoice-meta">
        <div className="invoice-title">Facture N° {invoiceNumber}</div>
        <div className="invoice-date">Date: {date}</div>
      </div>

      {/* Items Table */}
      <table className="invoice-items-table">
        <thead>
          <tr>
            <th>Description</th>
            <th>Code</th>
            <th>Quantité</th>
            <th>Prix</th>
            <th>TVA</th>
            <th>%</th>
            <th className="text-right">Montant</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item, i) => (
            <tr key={i}>
              <td>{item.description}<br /><small>{item.subDetails}</small></td>
              <td>{item.code}</td>
              <td>{item.quantity} {item.unit}</td>
              <td>{item.price.toFixed(2)}</td>
              <td>--</td>
              <td>--</td>
              <td className="text-right">{item.amount.toFixed(2)}</td>
            </tr>
          ))}
          <tr className="total-row">
            <td colSpan={6} className="text-right">TOTAL</td>
            <td className="text-right"><strong>{total.toFixed(2)}</strong></td>
          </tr>
        </tbody>
      </table>

      <div className="payment-terms">
        Paiement net à 30 jours<br />Avec nos remerciements.
      </div>

      {/* SWISS QR SECTION */}
      <div className="qr-invoice-section">
        <div className="scissors-line"><Scissors size={14} /> -------------------------------------------------------------------------------------------------------------------</div>
        
        <div className="qr-container">
           {/* Left Part: Receipt */}
           <div className="qr-receipt">
              <h4>Récépissé</h4>
              <div className="qr-block">
                 <span>Compte / Payable à</span>
                 <strong>CH17 3000 5243 6528 2601 U</strong>
                 <p>Soins & Accompagnement 24<br />Rue de l'Envers 19<br />2605 Sonceboz-Sombeval</p>
              </div>
              <div className="qr-block">
                 <span>Référence</span>
                 <strong>00 00000 00000 00000 00000 {invoiceNumber}</strong>
              </div>
              <div className="qr-block">
                 <span>Payable par</span>
                 <p>{client.lastName} {client.firstName}<br />{client.address}<br />{client.zip} {client.city}</p>
              </div>
              <div className="qr-amount-row">
                 <div className="qr-item"><span>Monnaie</span><strong>CHF</strong></div>
                 <div className="qr-item"><span>Montant</span><strong>{total.toFixed(2)}</strong></div>
              </div>
              <div className="depot-point">Point de dépôt</div>
           </div>

           {/* Right Part: Payment Section */}
           <div className="qr-payment-main">
              <div className="payment-left-col">
                 <h4>Section paiement</h4>
                 <div className="qr-code-placeholder">
                    {/* Simulated Swiss QR Code */}
                    <div className="qr-border">
                       <div className="qr-pixels"></div>
                       <div className="qr-swiss-cross"></div>
                    </div>
                 </div>
                 <div className="qr-amount-row large">
                    <div className="qr-item"><span>Monnaie</span><strong>CHF</strong></div>
                    <div className="qr-item"><span>Montant</span><strong>{total.toFixed(2)}</strong></div>
                 </div>
              </div>
              <div className="payment-right-col">
                 <div className="qr-block">
                    <span>Compte / Payable à</span>
                    <strong>CH17 3000 5243 6528 2601 U</strong>
                    <p>Soins & Accompagnement 24<br />Rue de l'Envers 19<br />2605 Sonceboz-Sombeval</p>
                 </div>
                 <div className="qr-block">
                    <span>Référence</span>
                    <strong>00 00000 00000 00000 00000 {invoiceNumber}</strong>
                 </div>
                 <div className="qr-block">
                    <span>Informations supplémentaires</span>
                    <p>//S1/10/{invoiceNumber}/11/260331/20/35/31/260331/40/0:30</p>
                 </div>
                 <div className="qr-block">
                    <span>Payable par</span>
                    <p>{client.lastName} {client.firstName}<br />{client.address}<br />{client.zip} {client.city}</p>
                 </div>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default InvoicePreview;
