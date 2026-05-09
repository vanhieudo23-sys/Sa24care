import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Layout from '../components/Layout';
import { ALL_PRESTATIONS } from '../data/allPrestations';
import {
  MapPin, Search, Users, Heart, Clock, Filter, ChevronDown,
  Home, Phone, User, AlertCircle, CheckCircle2, Stethoscope,
  Calendar, UserPlus, X, Plus, MoreHorizontal
} from 'lucide-react';
import './CartePatients.css';

interface PatientCard {
  patientId: string;
  patientName: string;
  initials: string;
  address: string | null;
  phone: string | null;
  prestations: any[];
  careTypes: string[];
  nextAppointment: string | null;
  status: 'Actif' | 'Annulé' | 'En attente';
}

const CARE_TYPE_LABELS: Record<string, string> = {
  soins: 'Soins',
  menages: 'Ménage',
  menage: 'Ménage',
  evaluation: 'Évaluation',
  transport: 'Transport',
  autre: 'Autre',
  rapport: 'Rapport',
};

const CARE_TYPE_COLORS: Record<string, string> = {
  soins: 'blue',
  menages: 'amber',
  menage: 'amber',
  evaluation: 'purple',
  transport: 'slate',
  autre: 'gray',
  rapport: 'teal',
};

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString('fr-CH', { day: '2-digit', month: 'short', year: 'numeric' });
}

function getWeekNumber(dateStr: string): string {
  const d = new Date(dateStr);
  const start = new Date(d.getFullYear(), 0, 1);
  const diff = d.getTime() - start.getTime();
  const weekNum = Math.ceil((diff / (1000 * 60 * 60 * 24) + start.getDay() + 1) / 7);
  return `${d.getFullYear()}-W${String(weekNum).padStart(2, '0')}`;
}

function getMonthKey(dateStr: string): string {
  const d = new Date(dateStr);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

const CartePatients = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [selectedPatient, setSelectedPatient] = useState<PatientCard | null>(null);

  const patients = useMemo(() => {
    const patientMap = new Map<string, PatientCard>();

    ALL_PRESTATIONS.forEach(p => {
      if (!p.patientId || p.patientName === 'N/A') return;

      if (!patientMap.has(p.patientId)) {
        patientMap.set(p.patientId, {
          patientId: p.patientId,
          patientName: p.patientName,
          initials: getInitials(p.patientName),
          address: null,
          phone: null,
          prestations: [],
          careTypes: [],
          nextAppointment: null,
          status: 'Actif',
        });
      }

      const entry = patientMap.get(p.patientId)!;
      entry.prestations.push(p);

      if (!entry.nextAppointment || p.date > entry.nextAppointment) {
        entry.nextAppointment = p.date;
      }

      const validatedCount = entry.prestations.filter(pr => pr.status === 'validated').length;
      const totalCount = entry.prestations.length;
      const cancelledRatio = (totalCount - validatedCount) / totalCount;
      if (cancelledRatio >= 0.5) {
        entry.status = 'Annulé';
      } else if (cancelledRatio > 0 && cancelledRatio < 0.5) {
        entry.status = 'En attente';
      } else {
        entry.status = 'Actif';
      }
    });

    return Array.from(patientMap.values()).map(entry => {
      const typeSet = new Set<string>();
      entry.prestations.forEach(pr => typeSet.add(pr.type));
      const sortedTypes = Array.from(typeSet).sort((a, b) => {
        const order = ['soins', 'menages', 'menage', 'evaluation', 'transport', 'autre', 'rapport'];
        return order.indexOf(a) - order.indexOf(b);
      });
      return { ...entry, careTypes: sortedTypes };
    });
  }, []);

  const allCareTypes = useMemo(() => {
    const types = new Set<string>();
    patients.forEach(p => p.careTypes.forEach(t => types.add(t)));
    return Array.from(types);
  }, [patients]);

  const filtered = useMemo(() => {
    return patients.filter(p => {
      const matchesSearch = p.patientName.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesType = selectedStatus === 'all' || p.careTypes.includes(selectedStatus);
      return matchesSearch && matchesType;
    });
  }, [patients, searchQuery, selectedStatus]);

  const detailFrequency = useMemo(() => {
    if (!selectedPatient) return null;

    const prestations = selectedPatient.prestations;
    const weeks = new Map<string, number>();
    const months = new Map<string, number>();

    prestations.forEach(p => {
      const wk = getWeekNumber(p.date);
      const mk = getMonthKey(p.date);
      weeks.set(wk, (weeks.get(wk) || 0) + 1);
      months.set(mk, (months.get(mk) || 0) + 1);
    });

    const totalWeeks = weeks.size || 1;
    const totalMonths = months.size || 1;
    const totalPrestations = prestations.length;

    return {
      total: totalPrestations,
      perWeek: (totalPrestations / totalWeeks).toFixed(1),
      perMonth: (totalPrestations / totalMonths).toFixed(1),
      weeksCount: totalWeeks,
      monthsCount: totalMonths,
      weeklyBreakdown: Array.from(weeks.entries()).sort(),
      monthlyBreakdown: Array.from(months.entries()).sort(),
    };
  }, [selectedPatient]);

  const statusIcon = (status: string) => {
    switch (status) {
      case 'Actif': return <CheckCircle2 size={14} />;
      case 'Annulé': return <X size={14} />;
      case 'En attente': return <AlertCircle size={14} />;
      default: return null;
    }
  };

  const compactToolbar = (
    <div className="carte-topbar">
      <div className="carte-search">
        <Search size={14} />
        <input
          type="text"
          placeholder="Rechercher un patient..."
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
        />
        {searchQuery && (
          <button className="carte-search-clear" onClick={() => setSearchQuery('')}>
            <X size={12} />
          </button>
        )}
      </div>
      <div className="carte-topbar-filters">
        <Filter size={12} />
        <button
          className={`carte-topbar-chip ${selectedStatus === 'all' ? 'active' : ''}`}
          onClick={() => setSelectedStatus('all')}
        >
          Tous
        </button>
        {allCareTypes.map(type => (
          <button
            key={type}
            className={`carte-topbar-chip ${selectedStatus === type ? 'active' : ''} badge-${CARE_TYPE_COLORS[type] || 'gray'}`}
            onClick={() => setSelectedStatus(selectedStatus === type ? 'all' : type)}
          >
            {CARE_TYPE_LABELS[type] || type}
          </button>
        ))}
      </div>
      <span className="carte-count">{filtered.length}/{patients.length}</span>
      <button className="carte-btn-add">
        <UserPlus size={13} /> Ajouter patient
      </button>
    </div>
  );

  return (
    <Layout title="Carte des Patients" extraHeaderContent={compactToolbar}>
      <div className="carte-container">
        <div className="carte-grid">
          {filtered.length === 0 && (
            <div className="carte-empty">
              <Users size={48} />
              <p>Aucun patient trouvé</p>
              <span>Essayez de modifier votre recherche ou vos filtres</span>
            </div>
          )}
          {filtered.map(patient => (
            <motion.div
              key={patient.patientId}
              className="patient-card"
              layout
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              whileHover={{ y: -4, boxShadow: '0 12px 32px rgba(16, 185, 129, 0.12)' }}
              onClick={() => setSelectedPatient(patient)}
            >
              <div className="patient-card-top">
                <div className="patient-avatar">
                  {patient.initials}
                </div>
                <div className={`patient-status-chip status-${patient.status.toLowerCase()}`}>
                  {statusIcon(patient.status)}
                  <span>{patient.status}</span>
                </div>
              </div>

              <h3 className="patient-card-name">{patient.patientName}</h3>

              {patient.address && (
                <div className="patient-card-address">
                  <MapPin size={14} />
                  <span>{patient.address}</span>
                </div>
              )}

              <div className="patient-card-types">
                {patient.careTypes.map(type => (
                  <span key={type} className={`care-badge badge-${CARE_TYPE_COLORS[type] || 'gray'}`}>
                    {CARE_TYPE_LABELS[type] || type}
                  </span>
                ))}
              </div>

              <div className="patient-card-footer">
                <div className="patient-card-stat">
                  <Calendar size={14} />
                  <span>{patient.prestations.length} interventions</span>
                </div>
                {patient.nextAppointment && (
                  <div className="patient-card-stat">
                    <Clock size={14} />
                    <span>Dernier: {formatDate(patient.nextAppointment)}</span>
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </div>

        <AnimatePresence>
          {selectedPatient && (
            <>
              <motion.div
                className="detail-overlay"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setSelectedPatient(null)}
              />
              <motion.aside
                className="detail-panel"
                initial={{ x: '100%' }}
                animate={{ x: 0 }}
                exit={{ x: '100%' }}
                transition={{ type: 'spring', damping: 30, stiffness: 300 }}
              >
                <div className="detail-panel-header">
                  <div className="detail-patient-identity">
                    <div className="detail-avatar">
                      {selectedPatient.initials}
                    </div>
                    <div>
                      <h2>{selectedPatient.patientName}</h2>
                      <span className={`detail-status status-${selectedPatient.status.toLowerCase()}`}>
                        {statusIcon(selectedPatient.status)}
                        {selectedPatient.status}
                      </span>
                    </div>
                  </div>
                  <button className="detail-close" onClick={() => setSelectedPatient(null)}>
                    <X size={20} />
                  </button>
                </div>

                <div className="detail-panel-body">
                  {selectedPatient.address && (
                    <div className="detail-info-row">
                      <Home size={16} />
                      <span>{selectedPatient.address}</span>
                    </div>
                  )}
                  {selectedPatient.phone && (
                    <div className="detail-info-row">
                      <Phone size={16} />
                      <span>{selectedPatient.phone}</span>
                    </div>
                  )}

                  <section className="detail-section">
                    <h3><Stethoscope size={16} /> Types de soins</h3>
                    <div className="detail-badges">
                      {selectedPatient.careTypes.map(type => (
                        <span key={type} className={`care-badge badge-${CARE_TYPE_COLORS[type] || 'gray'} detail-badge`}>
                          {CARE_TYPE_LABELS[type] || type}
                        </span>
                      ))}
                    </div>
                  </section>

                  {detailFrequency && (
                    <section className="detail-section">
                      <h3><Heart size={16} /> Fréquence</h3>
                      <div className="freq-grid">
                        <div className="freq-card">
                          <span className="freq-value">{detailFrequency.total}</span>
                          <span className="freq-label">Total interventions</span>
                        </div>
                        <div className="freq-card">
                          <span className="freq-value">{detailFrequency.perWeek}</span>
                          <span className="freq-label">Par semaine (moy.)</span>
                        </div>
                        <div className="freq-card">
                          <span className="freq-value">{detailFrequency.perMonth}</span>
                          <span className="freq-label">Par mois (moy.)</span>
                        </div>
                        <div className="freq-card">
                          <span className="freq-value">{detailFrequency.weeksCount}</span>
                          <span className="freq-label">Semaines actives</span>
                        </div>
                      </div>
                    </section>
                  )}

                  <section className="detail-section">
                    <h3><Calendar size={16} /> Interventions récentes</h3>
                    <div className="prestations-list">
                      {selectedPatient.prestations
                        .sort((a, b) => b.date.localeCompare(a.date))
                        .slice(0, 20)
                        .map(p => (
                          <div key={p.id} className="prestation-item">
                            <div className="prestation-item-left">
                              <span className={`care-badge badge-${CARE_TYPE_COLORS[p.type] || 'gray'} prestation-badge`}>
                                {CARE_TYPE_LABELS[p.type] || p.type}
                              </span>
                              <span className="prestation-date">{formatDate(p.date)}</span>
                              <span className="prestation-time">{p.startTime} - {p.endTime}</span>
                            </div>
                            <div className="prestation-item-right">
                              <span className={`prestation-status status-${p.status}`}>
                                {p.status === 'validated' ? <CheckCircle2 size={14} /> : <X size={14} />}
                                {p.status === 'validated' ? 'Validé' : 'Annulé'}
                              </span>
                              {p.employeeName && (
                                <span className="prestation-employee">
                                  <User size={12} />
                                  {p.employeeName}
                                </span>
                              )}
                            </div>
                            {p.notes && (
                              <div className="prestation-notes">{p.notes}</div>
                            )}
                          </div>
                        ))}
                    </div>
                  </section>
                </div>
              </motion.aside>
            </>
          )}
        </AnimatePresence>
      </div>
    </Layout>
  );
};

export default CartePatients;
