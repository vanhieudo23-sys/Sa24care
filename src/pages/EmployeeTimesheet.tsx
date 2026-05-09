import { useState, useMemo, useCallback, useEffect } from 'react';
import Layout from '../components/Layout';
import { useAuthContext } from '../context/AuthContext';
import { useStaffPlanning } from '../context/StaffPlanningContext';
import { 
  Clock, Download, Printer, ChevronLeft, ChevronRight, 
  CheckCircle2, FileText, Calendar, MapPin, DollarSign, Car, Wallet, Home
} from 'lucide-react';
import { format, parseISO, eachDayOfInterval, addMonths, subMonths, isSunday, getDay } from 'date-fns';
import { fr } from 'date-fns/locale';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { getAdvances } from '../services/prestationTrackingService';
import './EmployeeTimesheet.css';

/* ── Jours fériés du canton de Berne 2026 ── */
const BERN_HOLIDAYS_2026: { date: string; name: string }[] = [
  { date: '2026-01-01', name: 'Nouvel An' },
  { date: '2026-01-02', name: 'Saint-Berthold' },
  { date: '2026-04-03', name: 'Vendredi Saint' },
  { date: '2026-04-06', name: 'Lundi de Pâques' },
  { date: '2026-05-14', name: 'Ascension' },
  { date: '2026-05-25', name: 'Lundi de Pentecôte' },
  { date: '2026-08-01', name: 'Fête Nationale' },
  { date: '2026-12-25', name: 'Noël' },
  { date: '2026-12-26', name: 'Saint-Étienne' },
];

const isHoliday = (d: string): string | null => {
  const h = BERN_HOLIDAYS_2026.find(h => h.date === d);
  return h ? h.name : null;
};

const DAY_NAMES = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];

/* ── Période de paie : du 26 du mois passé au 25 du mois courant ── */
function getPayPeriod(today: Date): { start: Date; end: Date; label: string } {
  const currentY = today.getFullYear();
  const currentM = today.getMonth();
  let startMonth: number, startYear: number, endMonth: number, endYear: number;

  if (today.getDate() >= 26) {
    startMonth = currentM;
    startYear = currentY;
    endMonth = currentM + 1;
    endYear = currentY;
  } else {
    startMonth = currentM - 1;
    startYear = currentY;
    endMonth = currentM;
    endYear = currentY;
  }

  if (endMonth > 11) { endMonth = 0; endYear++; }
  if (startMonth < 0) { startMonth = 11; startYear--; }

  const start = new Date(startYear, startMonth, 26);
  const end = new Date(endYear, endMonth, 25);
  const label = `${format(start, 'dd MMMM', { locale: fr })} — ${format(end, 'dd MMMM yyyy', { locale: fr })}`;
  return { start, end, label };
}

interface EmployeeTimesheetProps { noLayout?: boolean; }

const EmployeeTimesheet: React.FC<EmployeeTimesheetProps> = ({ noLayout = false }) => {
  const { user } = useAuthContext();
  const planning = useStaffPlanning();
  const employeeName = planning.matchedCaregiverName || user?.name || 'Soignant';
  const today = new Date();

  const payPeriod = getPayPeriod(today);
  const [currentPeriodEnd, setCurrentPeriodEnd] = useState(payPeriod.end);
  const currentPayPeriod = getPayPeriod(currentPeriodEnd);

  /* ── Build period grid: one row per day (26 → 25) ── */
  const daysInPeriod = useMemo(() => {
    return eachDayOfInterval({ start: currentPayPeriod.start, end: currentPayPeriod.end });
  }, [currentPayPeriod.start, currentPayPeriod.end]);

  const periodRows = useMemo(() => {
    const prestationMap = new Map<string, typeof planning.prestationsWithTracking>();
    planning.prestationsWithTracking.forEach(p => {
      if (!prestationMap.has(p.date)) prestationMap.set(p.date, []);
      prestationMap.get(p.date)!.push(p);
    });

    return daysInPeriod.map(day => {
      const dateStr = format(day, 'yyyy-MM-dd');
      const prestations = prestationMap.get(dateStr) || [];
      const holiday = isHoliday(dateStr);
      const sunday = isSunday(day);
      const dayName = DAY_NAMES[getDay(day)];

      const validated = prestations.filter(p => p.status === 'validated');
      const totalHours = validated.reduce((s, p) => s + ((p.actualDuration ?? p.plannedDuration) / 60), 0);
      const totalKm = validated.reduce((s, p) => s + p.workingTravelKm, 0);
      const totalTravel = validated.reduce((s, p) => s + p.workingTravelTime, 0);
      const startTime = validated.length > 0 ? validated[0].actualStartTime || validated[0].plannedStartTime : '';
      const endTime = validated.length > 0 ? validated[validated.length - 1].actualEndTime || validated[validated.length - 1].plannedEndTime : '';
      const patients = [...new Set(validated.map(p => p.patientName))].join(', ');

      const isWorked = validated.length > 0;
      const type = holiday ? holiday : sunday ? 'Dimanche' : isWorked ? 'Travail' : '—';

      return {
        date: format(day, 'dd.MM.yyyy'),
        dateStr,
        dayName,
        type,
        start: startTime,
        end: endTime,
        hours: totalHours,
        km: totalKm,
        travelMin: totalTravel,
        isWorked,
        holiday: holiday || (sunday ? 'Dimanche' : null),
        patients,
        prestationCount: validated.length,
      };
    });
  }, [daysInPeriod, planning.prestationsWithTracking]);

  /* ── Totals ── */
  const totals = useMemo(() => {
    const workedRows = periodRows.filter(r => r.isWorked);
    return {
      hours: workedRows.reduce((s, r) => s + r.hours, 0),
      km: workedRows.reduce((s, r) => s + r.km, 0),
      travelMin: workedRows.reduce((s, r) => s + r.travelMin, 0),
      workedDays: workedRows.length,
      totalDays: periodRows.length,
      holidayDays: periodRows.filter(r => !!r.holiday).length,
    };
  }, [periodRows]);

  /* ── Expense tracking ── */
  const [advances, setAdvances] = useState<any[]>([]);

  useEffect(() => {
    const fetchExpenses = async () => {
      try {
        const startStr = format(currentPayPeriod.start, 'yyyy-MM-dd');
        const endStr = format(currentPayPeriod.end, 'yyyy-MM-dd');
        const data = await getAdvances(user?.id || '', startStr, endStr);
        setAdvances(Array.isArray(data) ? data : []);
      } catch {
        setAdvances([]);
      }
    };
    if (user?.id) fetchExpenses();
  }, [user?.id, currentPayPeriod.start, currentPayPeriod.end]);

  const expenseTotals = useMemo(() => {
    const parking = advances.filter(a => a.categorie === 'parking');
    const divers = advances.filter(a => a.categorie && a.categorie !== 'parking');
    return {
      parking: parking.reduce((s, a) => s + (a.montant || 0), 0),
      parkingCount: parking.length,
      avances: divers.reduce((s, a) => s + (a.montant || 0), 0),
      avancesCount: divers.length,
      totalExpenses: advances.reduce((s, a) => s + (a.montant || 0), 0),
      totalCount: advances.length,
    };
  }, [advances]);

  /* ── Navigation ── */
  const prevPeriod = useCallback(() => setCurrentPeriodEnd(d => {
    const prev = subMonths(d, 1);
    return new Date(prev.getFullYear(), prev.getMonth(), 25);
  }), []);
  const nextPeriod = useCallback(() => setCurrentPeriodEnd(d => {
    const next = addMonths(d, 1);
    // don't go past today
    return next > today ? d : new Date(next.getFullYear(), next.getMonth(), 25);
  }), [today]);

  /* ── PDF Export ── */
  const handleExportPDF = useCallback(() => {
    try {
      const doc = new jsPDF();
      const W = doc.internal.pageSize.getWidth();
      const M = 18; // margin

      // ── SA24 Header ──
      doc.setFillColor(248, 250, 252);
      doc.rect(0, 0, W, 22, 'F');
      doc.setFontSize(10); 
      doc.setFont('helvetica', 'bold'); 
      doc.setTextColor(30, 58, 95);
      doc.text("Soins & Accompagnement 24 Sàrl", M, 10);
      
      doc.setFontSize(6); 
      doc.setFont('helvetica', 'normal'); 
      doc.setTextColor(100, 116, 139);
      doc.text("Rue de l'Envers 19, 2605 Sonceboz | +41 79 952 41 22 | infos@sa24.ch", M, 15);
      
      doc.setDrawColor(226, 232, 240); 
      doc.setLineWidth(0.3); 
      doc.line(M, 23, W - M, 23);

      // ── Title ──
      let y = 30;
      doc.setFontSize(13); 
      doc.setFont('helvetica', 'bold'); 
      doc.setTextColor(30, 58, 95);
      doc.text('FEUILLE DE TEMPS', W / 2, y, { align: 'center' }); 
      y += 8;
      
      doc.setFontSize(9); 
      doc.setFont('helvetica', 'normal'); 
      doc.setTextColor(100, 116, 139);
      doc.text(`Période du ${currentPayPeriod.label}`, W / 2, y, { align: 'center' }); 
      y += 10;

      // ── Employee info ──
      doc.setFontSize(9); 
      doc.setFont('helvetica', 'bold'); 
      doc.setTextColor(30, 58, 95);
      doc.text(`Employé(e) : ${employeeName}`, M, y); 
      y += 6;
      
      doc.setFontSize(8); 
      doc.setFont('helvetica', 'normal'); 
      doc.setTextColor(71, 85, 105);
      doc.text(`Total heures : ${totals.hours.toFixed(1)} h  |  Km : ${totals.km.toFixed(0)} km  |  Jours travaillés : ${totals.workedDays}`, M, y);
      y += 10;

      // ── Table ──
      const head = [['Date', 'Jour', 'Début', 'Fin', 'Heures', 'KM', 'Trajet', 'Patient(s)']];
      const body = periodRows.map(r => [
        r.date,
        r.dayName,
        r.isWorked ? r.start : '',
        r.isWorked ? r.end : '',
        r.isWorked ? r.hours.toFixed(1) : (r.holiday || ''),
        r.km > 0 ? r.km.toFixed(0) : '',
        r.travelMin > 0 ? `${r.travelMin} min` : '',
        r.patients || '',
      ]);

      autoTable(doc, {
        startY: y,
        head,
        body,
        styles: { fontSize: 7, cellPadding: 2.5, lineColor: [226, 232, 240], lineWidth: 0.2 },
        headStyles: { fillColor: [30, 58, 95], textColor: 255, fontStyle: 'bold', fontSize: 7 },
        alternateRowStyles: { fillColor: [248, 250, 252] },
        columnStyles: {
          0: { cellWidth: 20 }, 1: { cellWidth: 14 }, 2: { cellWidth: 14 },
          3: { cellWidth: 14 }, 4: { cellWidth: 16 }, 5: { cellWidth: 14 },
          6: { cellWidth: 18 }, 7: { cellWidth: 'auto' },
        },
        didDrawPage: (data: any) => {
          doc.setFontSize(6); doc.setFont('helvetica', 'normal'); doc.setTextColor(148, 163, 184);
          doc.text(
            `SA24 Sàrl · Rue de l'Envers 19, 2605 Sonceboz · www.soins-accompagnement24.ch`,
            W / 2, doc.internal.pageSize.getHeight() - 8, { align: 'center' }
          );
        },
      });

      // ── Totals row ──
      const finalY = (doc as any).lastAutoTable?.finalY || y + 20;
      doc.setDrawColor(30, 58, 95); 
      doc.setLineWidth(0.5);
      doc.line(M, finalY + 6, W - M, finalY + 6);
      
      doc.setFontSize(8); 
      doc.setFont('helvetica', 'bold'); 
      doc.setTextColor(30, 58, 95);
      doc.text(`TOTAL : ${totals.hours.toFixed(1)} h  |  ${totals.km.toFixed(0)} km  |  ${totals.travelMin} min trajet  |  ${totals.workedDays} jours sur ${totals.totalDays}`, M, finalY + 12);

      // ── Signatures ──
      let expenseY = finalY + 18;
      doc.setFontSize(8); 
      doc.setFont('helvetica', 'bold'); 
      doc.setTextColor(30, 58, 95);
      doc.text('Débours / Frais :', M, expenseY); 
      expenseY += 5;
      
      doc.setFont('helvetica', 'normal'); 
      doc.setTextColor(71, 85, 105);
      doc.text(`Tickets parking : ${expenseTotals.parking.toFixed(2)} CHF  |  Avances patients : ${expenseTotals.avances.toFixed(2)} CHF  |  Total débours : ${expenseTotals.totalExpenses.toFixed(2)} CHF`, M, expenseY);
      
      expenseY += 10;
      doc.setDrawColor(226, 232, 240); 
      doc.setLineWidth(0.3); 
      doc.line(M, expenseY, W - M, expenseY);
      
      expenseY += 6;
      doc.setFontSize(8); 
      doc.setFont('helvetica', 'normal'); 
      doc.setTextColor(71, 85, 105);
      doc.text("L'employé(e) :", M + 5, expenseY);
      doc.text("L'employeur :", W / 2 + 5, expenseY);
      
      doc.setDrawColor(180, 188, 204); 
      doc.setLineWidth(0.4);
      doc.line(M + 5, expenseY + 12, W / 2 - 5, expenseY + 12);
      doc.line(W / 2 + 5, expenseY + 12, W - M - 5, expenseY + 12);
      
      doc.setFontSize(6); 
      doc.setFont('helvetica', 'italic'); 
      doc.setTextColor(148, 163, 184);
      doc.text('Date et signature', M + 5, expenseY + 17);
      doc.text('Date et signature / cachet', W / 2 + 5, expenseY + 17);

      doc.save(`Feuille_Temps_${employeeName.replace(/\s/g, '_')}_${format(currentPayPeriod.start, 'yyyy-MM')}.pdf`);
    } catch (err) {
      console.error('PDF Export failed:', err);
      planning.showToast('Erreur lors de la génération du PDF', 'error');
    }
  }, [employeeName, currentPayPeriod.label, currentPayPeriod.start, totals, expenseTotals, planning]);

  const handlePrint = useCallback(() => {
    window.print();
  }, []);

  const content = (
    <div className="cf-timesheet-view cf-page-habit animate-fade-in">
      <header className="ts-header-v4">
        <div className="ts-header-left">
          <h1>Feuille de Temps <span className="emp-pill">{employeeName}</span></h1>
          <p>Période du {currentPayPeriod.label}</p>
        </div>
        <div className="ts-header-actions">
          <button className="ts-action-btn outline" onClick={handlePrint}><Printer size={18} /> Imprimer</button>
          <button className="ts-action-btn primary" onClick={handleExportPDF}><Download size={18} /> Export PDF</button>
        </div>
      </header>

      {/* KPIs */}
      <div className="ts-stats-v4">
        <div className="ts-stat-card">
          <span className="ts-stat-label">Heures Effectives</span>
          <div className="ts-stat-main"><span className="ts-stat-value">{totals.hours.toFixed(1)}</span><small>h</small></div>
        </div>
        <div className="ts-stat-card purple">
          <span className="ts-stat-label">Trajet Total</span>
          <div className="ts-stat-main"><span className="ts-stat-value">{totals.km.toFixed(0)}</span><small>km</small></div>
          <div className="ts-stat-sub">({(totals.travelMin / 60).toFixed(1)}h)</div>
        </div>
        <div className="ts-stat-card green">
          <span className="ts-stat-label">Jours Travaillés</span>
          <div className="ts-stat-main"><span className="ts-stat-value">{totals.workedDays}</span><small>/{totals.totalDays}</small></div>
          <div className="ts-stat-sub">{totals.holidayDays > 0 ? `dont ${totals.holidayDays} férié(s)` : 'période'}</div>
        </div>
        <div className="ts-stat-card blue">
          <span className="ts-stat-label">Temps Réel</span>
          <div className="ts-stat-main"><CheckCircle2 size={20} style={{ color: '#10b981' }} /></div>
          <div className="ts-stat-sub">Prestations validées</div>
        </div>
      </div>

      {/* Period Navigation */}
      <div className="ts-toolbar-v4">
        <div className="month-nav-v4">
          <button className="nav-btn" onClick={prevPeriod}><ChevronLeft size={20} /></button>
          <strong>{currentPayPeriod.label}</strong>
          <button className="nav-btn" onClick={nextPeriod} disabled={currentPayPeriod.end >= today}><ChevronRight size={20} /></button>
        </div>
      </div>

      {/* Daily Grid */}
      <div className="ts-main-grid">
        <section className="ts-section">
          <h2 className="ts-section-title"><Calendar size={16} /> Détail Journalier</h2>
          <div className="ts-table-v4">
            <table className="cf-table">
              <thead>
                <tr>
                  <th>DATE</th>
                  <th>JOUR</th>
                  <th>DÉBUT</th>
                  <th>FIN</th>
                  <th>HEURES</th>
                  <th>KM</th>
                  <th>TRAJET</th>
                  <th>PATIENT(S)</th>
                </tr>
              </thead>
              <tbody>
                {periodRows.map((row, i) => (
                  <tr key={i} className={!row.isWorked ? 'ts-row-inactive' : ''}>
                    <td><strong>{row.date}</strong></td>
                    <td className={row.holiday ? 'ts-holiday' : ''}>{row.dayName}</td>
                    <td>{row.start || (row.holiday ? row.holiday : '—')}</td>
                    <td>{row.isWorked ? row.end : ''}</td>
                    <td className="amount-cell">{row.isWorked ? <strong>{row.hours.toFixed(1)}h</strong> : ''}</td>
                    <td>{row.km > 0 ? `${row.km.toFixed(0)} km` : ''}</td>
                    <td>{row.travelMin > 0 ? `${row.travelMin} min` : ''}</td>
                    <td className="text-sm">{row.patients || ''}</td>
                  </tr>
                ))}
                {periodRows.length === 0 && (
                  <tr><td colSpan={8} className="text-center py-4" style={{ color: '#94a3b8', fontStyle: 'italic' }}>
                    Aucune prestation pour cette période.
                  </td></tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* Summary Footer */}
      <div className="ts-footer-v4">
        <div className="ts-summary-card">
          <h3><FileText size={18} /> Récapitulatif {currentPayPeriod.label}</h3>
          <div className="ts-summary-grid">
            <div><span>Heures totales</span><strong>{totals.hours.toFixed(1)} h</strong></div>
            <div><span>Kilométrage</span><strong>{totals.km.toFixed(0)} km</strong></div>
            <div><span>Trajets</span><strong>{(totals.travelMin / 60).toFixed(1)} h</strong></div>
            <div><span>Jours travaillés</span><strong>{totals.workedDays} / {totals.totalDays}</strong></div>
            <div><span>Moyenne h/jour</span><strong>{totals.workedDays > 0 ? (totals.hours / totals.workedDays).toFixed(1) : '0'} h</strong></div>
            <div><span>Jours fériés</span><strong>{totals.holidayDays}</strong></div>
          </div>
        </div>

        {/* Expenses / Débours */}
        <div className="ts-summary-card">
          <h3><DollarSign size={18} /> Frais et Débours</h3>
          <div className="ts-summary-grid">
            <div className="ts-expense-row">
              <span><Car size={14} /> Tickets parking</span>
              <strong>{expenseTotals.parking.toFixed(2)} CHF</strong>
              <small>{expenseTotals.parkingCount} ticket(s)</small>
            </div>
            <div className="ts-expense-row">
              <span><Wallet size={14} /> Avances argent patient</span>
              <strong>{expenseTotals.avances.toFixed(2)} CHF</strong>
              <small>{expenseTotals.avancesCount} avance(s)</small>
            </div>
            <div className="ts-expense-row">
              <span><Home size={14} /> Frais foyer de jour</span>
              <strong>—</strong>
              <small>À venir</small>
            </div>
            <div className="ts-expense-row">
              <span><DollarSign size={14} /> Argent de poche patients</span>
              <strong>—</strong>
              <small>À venir</small>
            </div>
          </div>
          <p style={{ fontSize: '0.8rem', color: '#64748b', margin: '12px 0 0' }}>
            Total débours : <strong>{expenseTotals.totalExpenses.toFixed(2)} CHF</strong> ({expenseTotals.totalCount} enregistrements)
          </p>
        </div>
      </div>
    </div>
  );

  return noLayout ? content : <Layout title="Feuille de Temps">{content}</Layout>;
};

export default EmployeeTimesheet;
