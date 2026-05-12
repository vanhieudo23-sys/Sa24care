"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateSalaryPDF = exports.generateTarmedXML = void 0;
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
const TARIFS_SLD = {
    A: 0.93,
    B: 0.57,
    C: 0.47,
};
function padLeft(str, len, char = '0') {
    return String(str).padStart(len, char);
}
function formatDateISO(dateStr) {
    if (!dateStr)
        return '';
    const d = new Date(dateStr);
    return d.toISOString().split('T')[0];
}
function escapeXml(str) {
    if (!str)
        return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&apos;');
}
function generateInvoiceNumber() {
    const now = new Date();
    return `INV${now.getFullYear()}${padLeft(now.getMonth() + 1, 2)}${padLeft(now.getDate(), 2)}${padLeft(now.getHours(), 2)}${padLeft(now.getMinutes(), 2)}${padLeft(now.getSeconds(), 2)}`;
}
const generateTarmedXML = async (req, res) => {
    try {
        const { ordonnance_id, ordonnance_ids } = req.body;
        // Simple placeholder XML generation for each ordonnance ID
        const buildXml = (id) => `<?xml version="1.0" encoding="UTF-8"?>
<Tarmed>
  <Ordonnance id="${id}" />
  <InvoiceNumber>${generateInvoiceNumber()}</InvoiceNumber>
</Tarmed>`;
        if (ordonnance_ids && Array.isArray(ordonnance_ids)) {
            const results = [];
            for (const id of ordonnance_ids) {
                results.push({ id, xml: buildXml(id), invoiceNumber: generateInvoiceNumber() });
            }
            return res.status(200).json({ results });
        }
        if (ordonnance_id) {
            const xml = buildXml(ordonnance_id);
            res.setHeader('Content-Type', 'application/xml');
            return res.status(200).send(xml);
        }
        res.status(400).json({ error: 'Missing ordonnance_id or ordonnance_ids' });
    }
    catch (error) {
        console.error('Error in generateTarmedXML:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};
exports.generateTarmedXML = generateTarmedXML;
const generateSalaryPDF = async (req, res) => {
    try {
        const { salary_data } = req.body;
        if (!salary_data) {
            return res.status(400).json({ error: 'Missing salary_data' });
        }
        const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; margin: 20px; }
          .header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #333; padding-bottom: 10px; }
          .section { margin-bottom: 20px; }
          .section-title { font-weight: bold; font-size: 14px; background: #f0f0f0; padding: 5px; margin-bottom: 10px; }
          table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
          td { padding: 8px; border-bottom: 1px solid #ddd; }
          .label { width: 60%; text-align: left; }
          .value { width: 40%; text-align: right; font-weight: bold; }
          .total { background: #ffffcc; font-weight: bold; }
          .footer { text-align: center; font-size: 11px; color: #666; margin-top: 30px; }
        </style>
      </head>
      <body>
        <div class="header">
          <h2>FICHE DE PAIE MENSUELLE</h2>
          <p>${salary_data.employee.name} | ${salary_data.period.month}/${salary_data.period.year}</p>
        </div>

        <div class="section">
          <div class="section-title">RÉCAPITULATIF DES PRESTATIONS</div>
          <table>
            <tr>
              <td class="label">Nombre de jours travaillés:</td>
              <td class="value">${salary_data.prestations.count}</td>
            </tr>
            <tr>
              <td class="label">Heures totales:</td>
              <td class="value">${salary_data.prestations.total_hours} h</td>
            </tr>
          </table>
        </div>

        <div class="section">
          <div class="section-title">CALCUL DE LA PAIE</div>
          <table>
            <tr class="total" style="background: #ccffcc; font-size: 16px;">
              <td class="label">SALAIRE NET:</td>
              <td class="value">${salary_data.salary_calculation?.net_salary?.toFixed(2) || '0.00'} CHF</td>
            </tr>
          </table>
        </div>

        <div class="footer">
          <p>Document généré le ${new Date().toLocaleDateString('fr-FR')}</p>
          <p>Soins & Accompagnement 24</p>
        </div>
      </body>
      </html>
    `;
        res.status(200).json({
            success: true,
            html: htmlContent,
            filename: `Fiche_paie_${salary_data.employee.name}_${salary_data.period.month}_${salary_data.period.year}.pdf`
        });
    }
    catch (error) {
        console.error('Error in generateSalaryPDF:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};
exports.generateSalaryPDF = generateSalaryPDF;
