import { ArrowLeft, Users, FileSpreadsheet, FileText } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import './PatientExport.css';

const PatientExport = () => {
  const navigate = useNavigate();

  const tableData = [
    { age: '0-4 ans', m: 0, f: 0, t: 1 },
    { age: '5-9 ans', m: 0, f: 0, t: 0 },
    { age: '10-19 ans', m: 0, f: 0, t: 0 },
    { age: '20-64 ans', m: 12, f: 9, t: 21 },
    { age: '65-79 ans', m: 13, f: 20, t: 33 },
    { age: '80+ ans', m: 16, f: 25, t: 41 },
  ];

  return (
    <Layout title="">
      <div className="patient-export-page">
        <div className="ep-header">
          <button className="back-btn-ep" onClick={() => navigate('/patients')}>
            <ArrowLeft size={24} />
          </button>
          <div className="ep-title">
            <h1>Export Patients</h1>
            <p>Exportez les patients groupés par âge et sexe</p>
          </div>
        </div>

        <div className="ep-charts-row">
          <div className="ep-chart-card bar-chart-card">
             <h3>Distribution par groupe d'âge et genre</h3>
             <div className="bar-chart-mock">
                <div className="y-axis">
                  <span>28</span><span>21</span><span>14</span><span>7</span><span>0</span>
                </div>
                <div className="x-axis-container">
                  <div className="chart-bars">
                    <div className="bar-group"><div className="bar m" style={{height: '0%'}}></div><div className="bar f" style={{height: '0%'}}></div></div>
                    <div className="bar-group"><div className="bar m" style={{height: '0%'}}></div><div className="bar f" style={{height: '0%'}}></div></div>
                    <div className="bar-group"><div className="bar m" style={{height: '0%'}}></div><div className="bar f" style={{height: '0%'}}></div></div>
                    <div className="bar-group"><div className="bar m" style={{height: '42%'}}></div><div className="bar f" style={{height: '32%'}}></div></div>
                    <div className="bar-group"><div className="bar m" style={{height: '46%'}}></div><div className="bar f" style={{height: '71%'}}></div></div>
                    <div className="bar-group"><div className="bar m" style={{height: '57%'}}></div><div className="bar f" style={{height: '89%'}}></div></div>
                  </div>
                  <div className="x-axis-labels">
                    <span>0-4</span><span>5-9</span><span>10-19</span><span>20-64</span><span>65-79</span><span>80+</span>
                  </div>
                </div>
             </div>
             <div className="chart-legend">
                <span className="l-item"><div className="l-color m"></div> Hommes</span>
                <span className="l-item"><div className="l-color f"></div> Femmes</span>
             </div>
          </div>

          <div className="ep-chart-card pie-chart-card">
             <h3>Répartition par genre</h3>
             <div className="pie-mock">
               <svg viewBox="0 0 36 36" className="circular-chart">
                  <path className="circle-bg" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                  <path className="circle-f" strokeDasharray="57, 100" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                  <path className="circle-m" strokeDasharray="43, 100" d="M18 2.0845 a 15.9155 15.9155 0 0 0 0 31.831 a 15.9155 15.9155 0 0 0 0 -31.831" />
               </svg>
             </div>
             <div className="pie-stats">
               <div className="p-stat">
                  <strong className="m">41</strong>
                  <span>Hommes</span>
                  <small>43%</small>
               </div>
               <div className="p-stat">
                  <strong className="f">54</strong>
                  <span>Femmes</span>
                  <small>57%</small>
               </div>
             </div>
          </div>
        </div>

        <div className="ep-table-card">
          <div className="ept-header">
            <div>
              <h3>Récapitulatif par Groupe d'Âge</h3>
              <p>Cliquez sur un groupe ou un nombre pour voir la liste des patients</p>
            </div>
            <div className="ept-filter">
              <span>Filtrer par année d'admission :</span>
              <select><option>Toutes les années</option></select>
            </div>
          </div>

          <table className="ep-table">
            <thead>
              <tr>
                <th>Groupe Âge</th>
                <th>Hommes</th>
                <th>Femmes</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {tableData.map((row, i) => (
                <tr key={i}>
                  <td><Users size={16} color="#9ca3af" /> {row.age}</td>
                  <td className="blue-cell">{row.m}</td>
                  <td className="red-cell">{row.f}</td>
                  <td className="total-cell">{row.t}</td>
                </tr>
              ))}
              <tr className="total-row">
                <td>TOTAL</td>
                <td className="blue-cell">41</td>
                <td className="red-cell">54</td>
                <td className="total-cell">96</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="ep-action-buttons">
           <button className="btn-teal"><FileSpreadsheet size={18}/> Export CSV complet</button>
           <button className="btn-green"><FileSpreadsheet size={18}/> Exporter en Excel</button>
           <button className="btn-red"><FileText size={18}/> Exporter en PDF</button>
        </div>
      </div>
    </Layout>
  );
};

export default PatientExport;
