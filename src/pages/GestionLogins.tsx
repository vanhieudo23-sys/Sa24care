import { useState, useEffect, useCallback } from 'react';
import Layout from '../components/Layout';
import {
  Users, UserPlus, Search, Shield, Key, Edit2, Trash2, X,
  UserCheck, CheckCircle, AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { getUsers, getUserStats, createUser, updateUser, deleteUser, resetUserPassword } from '../services';
import './GestionLogins.css';

interface UserAccount {
  id: string;
  email: string;
  name: string;
  role: string;
  createdAt: string;
  updatedAt?: string;
}

interface UserStats {
  total: number;
  admins: number;
  staff: number;
  nurses: number;
  employees: number;
}

const ROLES = ['ADMIN', 'STAFF', 'NURSE', 'EMPLOYEE'] as const;
const ROLE_LABELS: Record<string, string> = {
  ADMIN: 'Administrateur',
  STAFF: 'Personnel',
  NURSE: 'Soignant',
  EMPLOYEE: 'Employé',
};

const GestionLogins = ({ noLayout = false }: { noLayout?: boolean }) => {
  const [users, setUsers] = useState<UserAccount[]>([]);
  const [stats, setStats] = useState<UserStats>({ total: 0, admins: 0, staff: 0, nurses: 0, employees: 0 });
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState<UserAccount | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<UserAccount | null>(null);
  const [showResetPwd, setShowResetPwd] = useState<UserAccount | null>(null);
  const [formData, setFormData] = useState({ name: '', email: '', role: 'STAFF', password: '' });
  const [resetPwdValue, setResetPwdValue] = useState('');
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);

  const toastMsg = useCallback((msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  }, []);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const [usersData, statsData] = await Promise.all([
        getUsers({ search: search || undefined, role: roleFilter !== 'all' ? roleFilter : undefined }),
        getUserStats(),
      ]);
      setUsers(usersData);
      setStats(statsData);
    } catch {
      toastMsg('Erreur lors du chargement des données', 'error');
    } finally {
      setLoading(false);
    }
  }, [search, roleFilter, toastMsg]);

  useEffect(() => {
    const timer = setTimeout(fetchData, 300);
    return () => clearTimeout(timer);
  }, [fetchData]);

  const openCreate = () => {
    setEditingUser(null);
    setFormData({ name: '', email: '', role: 'STAFF', password: '' });
    setShowModal(true);
  };

  const openEdit = (u: UserAccount) => {
    setEditingUser(u);
    setFormData({ name: u.name, email: u.email, role: u.role, password: '' });
    setShowModal(true);
  };

  const handleSave = async () => {
    try {
      if (editingUser) {
        const updates: any = { name: formData.name, email: formData.email, role: formData.role };
        if (formData.password) updates.password = formData.password;
        await updateUser(editingUser.id, updates);
        toastMsg('Utilisateur mis à jour');
      } else {
        await createUser(formData);
        toastMsg('Utilisateur créé');
      }
      setShowModal(false);
      fetchData();
    } catch (err: any) {
      toastMsg(err?.response?.data?.error || 'Erreur', 'error');
    }
  };

  const handleDelete = async () => {
    if (!showDeleteConfirm) return;
    try {
      await deleteUser(showDeleteConfirm.id);
      toastMsg('Utilisateur supprimé');
      setShowDeleteConfirm(null);
      fetchData();
    } catch {
      toastMsg('Erreur lors de la suppression', 'error');
    }
  };

  const handleResetPwd = async () => {
    if (!showResetPwd || !resetPwdValue) return;
    try {
      await resetUserPassword(showResetPwd.id, resetPwdValue);
      toastMsg('Mot de passe réinitialisé');
      setShowResetPwd(null);
      setResetPwdValue('');
    } catch {
      toastMsg('Erreur', 'error');
    }
  };

  const statCards = [
    { icon: Users, color: '#6366f1', value: stats.total, label: 'Total' },
    { icon: Shield, color: '#4f46e5', value: stats.admins, label: 'Admins' },
    { icon: UserCheck, color: '#059669', value: stats.staff, label: 'Personnel' },
    { icon: UserCheck, color: '#2563eb', value: stats.nurses, label: 'Soignants' },
    { icon: Users, color: '#d97706', value: stats.employees, label: 'Employés' },
  ];

  const roleBadgeClass = (role: string) => `gl-v7-badge gl-v7-badge-${role.toLowerCase()}`;

  const content = (
    <div className="cf-page-habit">
      <header className="section-header-v7">
        <div>
          <h1 className="plan-main-title">Gestion des Logins</h1>
          <p className="plan-subtitle">Gérez les comptes utilisateur et leurs accès à la plateforme.</p>
        </div>
        <div className="header-actions">
          <button className="cf-btn cf-btn-primary" onClick={openCreate}>
            <UserPlus size={16} /> Nouvel utilisateur
          </button>
        </div>
      </header>

      <div className="gl-v7-stats-grid">
        {statCards.map(s => (
          <div key={s.label} className="gl-v7-stat-card">
            <div className="gl-v7-stat-icon" style={{ background: s.color + '15', color: s.color }}>
              <s.icon size={20} />
            </div>
            <div className="gl-v7-stat-value" style={{ color: s.color }}>{s.value}</div>
            <div className="gl-v7-stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="gl-v7-toolbar">
        <div className="gl-v7-search">
          <Search size={16} />
          <input
            type="text"
            placeholder="Rechercher par nom ou email..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <div className="cf-pills-nav">
          {['all', ...ROLES].map(r => (
            <button
              key={r}
              className={`cf-pill-btn ${roleFilter === r ? 'active' : ''}`}
              onClick={() => setRoleFilter(r)}
            >
              {r === 'all' ? 'Tous' : ROLE_LABELS[r] || r}
            </button>
          ))}
        </div>
      </div>

      <div className="gl-v7-table-container">
        {loading ? (
          <div className="gl-v7-empty"><p>Chargement...</p></div>
        ) : users.length === 0 ? (
          <div className="gl-v7-empty">
            <Users size={36} />
            <p>Aucun utilisateur trouvé</p>
          </div>
        ) : (
          <table className="gl-v7-table">
            <thead>
              <tr>
                <th>Nom</th>
                <th>Email</th>
                <th>Rôle</th>
                <th>Créé le</th>
                <th style={{ width: 120 }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u.id}>
                  <td style={{ fontWeight: 600 }}>{u.name}</td>
                  <td>{u.email}</td>
                  <td><span className={roleBadgeClass(u.role)}>{ROLE_LABELS[u.role] || u.role}</span></td>
                  <td>{new Date(u.createdAt).toLocaleDateString('fr-CH')}</td>
                  <td>
                    <div className="gl-v7-actions">
                      <button className="gl-v7-action-btn" title="Modifier" onClick={() => openEdit(u)}>
                        <Edit2 size={14} />
                      </button>
                      <button className="gl-v7-action-btn" title="Réinitialiser mot de passe" onClick={() => { setShowResetPwd(u); setResetPwdValue(''); }}>
                        <Key size={14} />
                      </button>
                      <button className="gl-v7-action-btn delete" title="Supprimer" onClick={() => setShowDeleteConfirm(u)}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Create/Edit Modal */}
      <AnimatePresence>
        {showModal && (
          <>
            <motion.div className="gl-v7-modal-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowModal(false)} />
            <motion.div className="gl-v7-modal" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}>
              <div className="gl-v7-modal-header">
                <h3>{editingUser ? 'Modifier l\'utilisateur' : 'Nouvel utilisateur'}</h3>
                <button className="gl-v7-modal-close" onClick={() => setShowModal(false)}><X size={16} /></button>
              </div>
              <div className="gl-v7-modal-body">
                <div className="gl-v7-form-group">
                  <label>Nom complet</label>
                  <input type="text" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} placeholder="Nom et prénom" />
                </div>
                <div className="gl-v7-form-group">
                  <label>Email</label>
                  <input type="email" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} placeholder="email@example.com" />
                </div>
                <div className="gl-v7-form-group">
                  <label>Rôle</label>
                  <select value={formData.role} onChange={e => setFormData({ ...formData, role: e.target.value })}>
                    {ROLES.map(r => <option key={r} value={r}>{ROLE_LABELS[r]}</option>)}
                  </select>
                </div>
                <div className="gl-v7-form-group">
                  <label>{editingUser ? 'Nouveau mot de passe (laisser vide pour ne pas changer)' : 'Mot de passe'}</label>
                  <input type="password" value={formData.password} onChange={e => setFormData({ ...formData, password: e.target.value })} placeholder={editingUser ? 'Optionnel' : 'Mot de passe'} />
                </div>
              </div>
              <div className="gl-v7-modal-footer">
                <button className="cf-btn cf-btn-secondary" onClick={() => setShowModal(false)}>Annuler</button>
                <button className="cf-btn cf-btn-primary" onClick={handleSave}>
                  {editingUser ? 'Enregistrer' : 'Créer'}
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Delete Confirmation */}
      <AnimatePresence>
        {showDeleteConfirm && (
          <>
            <motion.div className="gl-v7-modal-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowDeleteConfirm(null)} />
            <motion.div className="gl-v7-modal" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}>
              <div className="gl-v7-modal-header">
                <h3 style={{ color: '#ef4444' }}>Confirmer la suppression</h3>
                <button className="gl-v7-modal-close" onClick={() => setShowDeleteConfirm(null)}><X size={16} /></button>
              </div>
              <div className="gl-v7-modal-body">
                <p style={{ color: 'var(--text-secondary)' }}>
                  Êtes-vous sûr de vouloir supprimer le compte de <strong>{showDeleteConfirm.name}</strong> ({showDeleteConfirm.email}) ?
                  Cette action est irréversible.
                </p>
              </div>
              <div className="gl-v7-modal-footer">
                <button className="cf-btn cf-btn-secondary" onClick={() => setShowDeleteConfirm(null)}>Annuler</button>
                <button className="cf-btn cf-btn-primary" style={{ background: '#ef4444', borderColor: '#ef4444' }} onClick={handleDelete}>
                  <Trash2 size={14} /> Supprimer
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Reset Password Modal */}
      <AnimatePresence>
        {showResetPwd && (
          <>
            <motion.div className="gl-v7-modal-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowResetPwd(null)} />
            <motion.div className="gl-v7-modal" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}>
              <div className="gl-v7-modal-header">
                <h3>Réinitialiser le mot de passe</h3>
                <button className="gl-v7-modal-close" onClick={() => setShowResetPwd(null)}><X size={16} /></button>
              </div>
              <div className="gl-v7-modal-body">
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                  Pour : <strong>{showResetPwd.name}</strong> ({showResetPwd.email})
                </p>
                <div className="gl-v7-form-group">
                  <label>Nouveau mot de passe</label>
                  <input type="password" value={resetPwdValue} onChange={e => setResetPwdValue(e.target.value)} placeholder="Nouveau mot de passe" autoFocus />
                </div>
              </div>
              <div className="gl-v7-modal-footer">
                <button className="cf-btn cf-btn-secondary" onClick={() => setShowResetPwd(null)}>Annuler</button>
                <button className="cf-btn cf-btn-primary" onClick={handleResetPwd} disabled={!resetPwdValue}>
                  <Key size={14} /> Réinitialiser
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div className="gl-v7-toast" initial={{ y: 50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 50, opacity: 0 }}>
            {toast.type === 'success' ? <CheckCircle size={14} /> : <AlertCircle size={14} />}
            {toast.msg}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );

  if (noLayout) return content;
  return <Layout title="" showBack>{content}</Layout>;
};

export default GestionLogins;
