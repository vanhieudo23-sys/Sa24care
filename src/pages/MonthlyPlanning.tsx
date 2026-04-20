import React, { useState } from 'react';
import Layout from '../components/Layout';
import { 
  ChevronLeft, ChevronRight, Download, Upload, Plus, 
  Search, Filter, Settings, Users, Zap, FileSpreadsheet, MoreHorizontal,
  Calendar
} from 'lucide-react';
import './MonthlyPlanning.css';

const employees = [
  { id: 1, name: 'Apolline Lussiez', role: 'Infirmière' },
  { id: 2, name: 'Cécile Cattin', role: 'Infirmière' },
  { id: 3, name: 'Emmanuela Joyce', role: 'ASSC' },
  { id: 4, name: 'Kim Doyon', role: 'Aide-Soignante' },
  { id: 5, name: 'Luam Mernigsteab', role: 'Aide-Soignante' },
  { id: 6, name: 'Nadia Bessas', role: 'Infirmière' },
  { id: 7, name: 'Ophélie Griselli', role: 'ASSC' },
  { id: 8, name: 'Sabine Amombo', role: 'Aide-Soignante' },
  { id: 9, name: 'Smiljkovic Zeljka', role: 'Aide-Soignante' },
  { id: 10, name: 'Tesnim Khlaf', role: 'Infirmière' },
];

const shiftTypes = {
  T: { label: 'Travail', color: '#10b981', textColor: 'white' },
  C: { label: 'Congé', color: '#f59e0b', textColor: 'white' },
  V: { label: 'Vacances', color: '#3b82f6', textColor: 'white' },
  M: { label: 'Maladie', color: '#ef4444', textColor: 'white' },
  I: { label: 'Indisponible', color: '#94a3b8', textColor: 'white' },
  TC: { label: 'Mi-journée', color: '#f59e0b', textColor: 'white', display: 'T/C' },
  TIC: { label: 'Soins intensifs', color: '#7c3aed', textColor: 'white', display: 'TIC' },
  F: { label: 'Formation', color: '#1e40af', textColor: 'white' },
};

const MonthlyPlanning = () => {
  const [currentMonth, setCurrentMonth] = useState('Mars 2026');
  const [currentPeriod, setCurrentPeriod] = useState('Période 26/2/2026 → 25/3/2026');
  
  // Simulated days from Feb 26 to March 25
  const days = [
    { day: 'JEU', num: 26, isWeekend: false, month: 'FEV' },
    { day: 'VEN', num: 27, isWeekend: false, month: 'FEV' },
    { day: 'SAM', num: 28, isWeekend: true, month: 'FEV' },
    { day: 'DIM', num: 1, isWeekend: true, month: 'MAR' },
    { day: 'LUN', num: 2, isWeekend: false, month: 'MAR' },
    { day: 'MAR', num: 3, isWeekend: false, month: 'MAR' },
    { day: 'MER', num: 4, isWeekend: false, month: 'MAR' },
    { day: 'JEU', num: 5, isWeekend: false, month: 'MAR' },
    { day: 'VEN', num: 6, isWeekend: false, month: 'MAR' },
    { day: 'SAM', num: 7, isWeekend: true, month: 'MAR' },
    { day: 'DIM', num: 8, isWeekend: true, month: 'MAR' },
    { day: 'LUN', num: 9, isWeekend: false, month: 'MAR' },
    { day: 'MAR', num: 10, isWeekend: false, month: 'MAR' },
    { day: 'MER', num: 11, isWeekend: false, month: 'MAR' },
    { day: 'JEU', num: 12, isWeekend: false, month: 'MAR' },
    { day: 'VEN', num: 13, isWeekend: false, month: 'MAR' },
    { day: 'SAM', num: 14, isWeekend: true, month: 'MAR' },
    { day: 'DIM', num: 15, isWeekend: true, month: 'MAR' },
    { day: 'LUN', num: 16, isWeekend: false, month: 'MAR' },
    { day: 'MAR', num: 17, isWeekend: false, month: 'MAR' },
    { day: 'MER', num: 18, isWeekend: false, month: 'MAR' },
    { day: 'JEU', num: 19, isWeekend: false, month: 'MAR' },
    { day: 'VEN', num: 20, isWeekend: false, month: 'MAR' },
    { day: 'SAM', num: 21, isWeekend: true, month: 'MAR' },
    { day: 'DIM', num: 22, isWeekend: true, month: 'MAR' },
    { day: 'LUN', num: 23, isWeekend: false, month: 'MAR' },
    { day: 'MAR', num: 24, isWeekend: false, month: 'MAR' },
    { day: 'MER', num: 25, isWeekend: false, month: 'MAR' },
  ];

  return (
    <Layout title="Planning Mensuel">
      <div className="monthly-planning-v3">
        
        {/* Top Navigation Bar */}
        <div className="planning-toolbar-v3">
           <div className="t-left">
              <button className="nav-btn"><ChevronLeft size={20}/></button>
              <div className="month-picker-v3">
                 <Calendar size={18} />
                 <span>{currentMonth}</span>
                 <ChevronRight size={16} />
              </div>
              <button className="nav-btn"><ChevronRight size={20}/></button>
              <div className="period-badge">{currentPeriod}</div>
           </div>
           <div className="t-right">
              <button className="t-btn secondary"><Users size={16}/> Sélection multiple</button>
              <button className="t-btn accent"><Zap size={16}/> Auto 5/2 (26-25)</button>
              <button className="t-btn secondary"><Upload size={16}/> Importer PDF</button>
              <button className="t-btn secondary"><Download size={16}/> Exporter PDF</button>
           </div>
        </div>

        {/* Legend Bar */}
        <div className="legend-bar-v3">
          {Object.entries(shiftTypes).map(([key, value]) => (
            <div key={key} className="legend-item-v3">
              <span className="l-pill" style={{ backgroundColor: value.color }}>{value.display || key}</span>
              <span className="l-text">{value.label}</span>
            </div>
          ))}
          <div className="search-employee-v3">
             <input type="text" placeholder="Rechercher un employé..." />
             <div className="team-filter">Toutes les équipes (12) <ChevronDown size={14}/></div>
          </div>
        </div>

        {/* Main Grid */}
        <div className="roster-wrapper-v3">
           <table className="roster-table-v3">
              <thead>
                <tr>
                  <th className="sticky-col-v3 emp-header">Employé</th>
                  {days.map((d, i) => (
                    <th key={i} className={`day-header-v3 ${d.isWeekend ? 'weekend' : ''}`}>
                      <div className="d-label">{d.day}</div>
                      <div className="d-num">{d.num}</div>
                    </th>
                  ))}
                  <th className="total-header-v3">T</th>
                </tr>
              </thead>
              <tbody>
                {employees.map(emp => (
                  <tr key={emp.id}>
                    <td className="sticky-col-v3 emp-cell">
                      <strong>{emp.name}</strong>
                    </td>
                    {days.map((d, i) => {
                      // Simulate a roster pattern
                      let type = 'T';
                      if (d.isWeekend) type = 'C';
                      if (emp.id === 6) type = 'M';
                      if (emp.id === 2 && d.num > 13 && d.num < 22) type = 'V';
                      
                      const shift = shiftTypes[type as keyof typeof shiftTypes];

                      return (
                        <td key={i} className={`shift-cell-v3 ${d.isWeekend ? 'weekend' : ''}`}>
                           <div className="shift-pill-v3" style={{ backgroundColor: shift.color }}>
                              {shift.display || type}
                           </div>
                        </td>
                      );
                    })}
                    <td className="total-cell-v3"><strong>{emp.id === 6 ? '-' : '16'}</strong></td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                 <tr className="footer-row-v3">
                    <td className="sticky-col-v3"><strong>Total T</strong></td>
                    {days.map((d, i) => (
                      <td key={i}><strong>{d.isWeekend ? '4' : '8'}</strong></td>
                    ))}
                    <td><strong>158</strong></td>
                 </tr>
              </tfoot>
           </table>
        </div>
      </div>
    </Layout>
  );
};

const ChevronDown = ({ size }: any) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="m6 9 6 6 6-6"/>
  </svg>
);

export default MonthlyPlanning;
