import React from 'react';
import { X, Printer, Download } from 'lucide-react';
import './SalarySlipPreview.css';

interface SalarySlipProps {
  onClose: () => void;
  staffName: string;
  role: string;
  month: string;
  baseSalary: number;
}

const SalarySlipPreview: React.FC<SalarySlipProps> = ({ onClose, staffName, role, month, baseSalary }) => {
  const avsRate = 0.053;
  const acRate = 0.011;
  const lppAmount = 250.00; // Mock fixed amount
  
  const avsDeduction = baseSalary * avsRate;
  const acDeduction = baseSalary * acRate;
  const totalDeductions = avsDeduction + acDeduction + lppAmount;
  const netSalary = baseSalary - totalDeductions;

  return (
    <div className="pdf-overlay">
      <div className="pdf-container salary-slip">
        <div className="pdf-toolbar no-print">
          <button className="icon-btn" onClick={() => window.print()}><Printer size={18} /> Imprimer / PDF</button>
          <button className="icon-btn close" onClick={onClose}><X size={20} /></button>
        </div>

        <div className="slip-content print-area">
          <header className="slip-header">
            <div className="company-info">
              <div className="company-logo-placeholder">SA24CARE</div>
              <div className="company-address">
                <strong>SA24CARE Sàrl</strong><br /><br />
                Route de Moutier 15<br />
                2732 Reconvilier<br />
                CHE-123.456.789 TVA
              </div>
            </div>
            <div className="slip-title">
              <h1>Fiche de salaire</h1>
              <span className="period">Période: {month} 2026</span>
            </div>
          </header>

          <section className="employee-section">
            <div className="employee-info">
              <strong>{staffName}</strong><br />
              Rue de l'Hôpital 45<br />
              2740 Moutier
            </div>
            <div className="employee-details">
              <div className="detail-row"><span>N° Collaborateur:</span> <span>100{staffName.length}</span></div>
              <div className="detail-row"><span>N° AVS:</span> <span>756.1234.5678.90</span></div>
              <div className="detail-row"><span>Taux d'activité:</span> <span>100%</span></div>
            </div>
          </section>

          <table className="slip-table">
            <thead>
              <tr>
                <th>Rubrique</th>
                <th>Base / Nombre</th>
                <th>Taux %</th>
                <th>Allocations</th>
                <th>Déductions</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Salaire de base mensuel</td>
                <td>{baseSalary.toFixed(2)}</td>
                <td></td>
                <td>{baseSalary.toFixed(2)}</td>
                <td></td>
              </tr>
              <tr>
                <td>Assurance vieillesse et survivants (AVS)</td>
                <td>{baseSalary.toFixed(2)}</td>
                <td>{(avsRate * 100).toFixed(2)}</td>
                <td></td>
                <td>{avsDeduction.toFixed(2)}</td>
              </tr>
              <tr>
                <td>Assurance chômage (AC)</td>
                <td>{baseSalary.toFixed(2)}</td>
                <td>{(acRate * 100).toFixed(2)}</td>
                <td></td>
                <td>{acDeduction.toFixed(2)}</td>
              </tr>
              <tr>
                <td>Prévoyance professionnelle (LPP)</td>
                <td></td>
                <td></td>
                <td></td>
                <td>{lppAmount.toFixed(2)}</td>
              </tr>
              <tr className="empty-row"><td colSpan={5}></td></tr>
              <tr>
                <td>Indemnité repas / frais</td>
                <td></td>
                <td></td>
                <td>120.00</td>
                <td></td>
              </tr>
            </tbody>
            <tfoot>
              <tr className="total-row">
                <td colSpan={3}>Totaux</td>
                <td>{(baseSalary + 120).toFixed(2)}</td>
                <td>{totalDeductions.toFixed(2)}</td>
              </tr>
              <tr className="net-row">
                <td colSpan={3}>Salaire net à verser (CHF)</td>
                <td colSpan={2}>{(netSalary + 120).toFixed(2)}</td>
              </tr>
            </tfoot>
          </table>

          <footer className="slip-footer">
            <p>Versé sur votre compte bancaire le 25 du mois.</p>
            <div className="footer-line"></div>
            <p className="legal">Document généré par SA24CARE ERP - Conforme aux normes suisses</p>
          </footer>
        </div>
      </div>
    </div>
  );
};

export default SalarySlipPreview;
