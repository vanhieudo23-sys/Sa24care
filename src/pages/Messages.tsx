import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Layout from '../components/Layout';
import { useAuthContext } from '../context/AuthContext';
import { format } from 'date-fns';
import {
  MessageSquare, Send, Ban, Home, MessageCircle, Lightbulb, AlertCircle, Trash2
} from 'lucide-react';
import './Messages.css';

/* ── 4 Thèmes de communication ── */
const THEMES = [
  { id: 'absence', label: 'Absence patient', icon: Ban, color: '#ef4444', desc: 'Absences, indisponibilités, reports de visite' },
  { id: 'retour', label: 'Retour à domicile', icon: Home, color: '#10b981', desc: 'Organisation du retour, matériel, suivi' },
  { id: 'amelioration', label: 'Demande d\'amélioration', icon: Lightbulb, color: '#8b5cf6', desc: 'Suggestions, processus, qualité' },
  { id: 'remarques', label: 'Remarques générales', icon: MessageCircle, color: '#f59e0b', desc: 'Famille, organisations, partenaires, observations' },
] as const;

type ThemeId = typeof THEMES[number]['id'];

interface ThemedMessage {
  id: string;
  themeId: ThemeId;
  author: string;
  authorInitials: string;
  text: string;
  date: string;
  time: string;
  priority: 'normal' | 'urgent';
}

const STORAGE_KEY = 'careflow_messages';

function loadMessages(): ThemedMessage[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const msgs = JSON.parse(raw) as ThemedMessage[];
    // Nettoyage: filtrer les anciens messages de 'Jean Paul Kapet'
    return msgs.filter(m => 
      !/jean[- ]paul/i.test(m.author) && 
      !/kapet/i.test(m.author)
    );
  } catch { return []; }
}

function saveMessages(msgs: ThemedMessage[]) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(msgs)); } catch {}
}

function uid(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

interface MessagesProps { noLayout?: boolean; }

const Messages: React.FC<MessagesProps> = ({ noLayout = false }) => {
  const { user } = useAuthContext();
  
  // Sécurité: s'assurer que l'auteur n'est pas une identité de mock résiduelle
  const rawName = user?.name || '';
  const isMock = /jean[- ]paul/i.test(rawName) || /kapet/i.test(rawName);
  const authorName = (rawName && !isMock) ? rawName : 'Soignant';
  
  const authorInitials = authorName.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

  const [messages, setMessages] = useState<ThemedMessage[]>(loadMessages);
  const [activeTheme, setActiveTheme] = useState<ThemeId>('absence');
  const [newText, setNewText] = useState('');
  const [priority, setPriority] = useState<'normal' | 'urgent'>('normal');

  const themeMessages = useMemo(() =>
    messages.filter(m => m.themeId === activeTheme).sort((a, b) => b.date.localeCompare(a.date) || b.time.localeCompare(a.time)),
    [messages, activeTheme]
  );

  const handleSend = () => {
    if (!newText.trim()) return;
    const now = new Date();
    const msg: ThemedMessage = {
      id: uid(),
      themeId: activeTheme,
      author: authorName,
      authorInitials,
      text: newText.trim(),
      date: format(now, 'yyyy-MM-dd'),
      time: format(now, 'HH:mm'),
      priority,
    };
    const updated = [msg, ...messages];
    setMessages(updated);
    saveMessages(updated);
    setNewText('');
    setPriority('normal');
  };

  const handleDelete = (id: string) => {
    const updated = messages.filter(m => m.id !== id);
    setMessages(updated);
    saveMessages(updated);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const theme = THEMES.find(t => t.id === activeTheme)!;
  const ThemeIcon = theme.icon;

  const content = (
    <div className="msg-container cf-page-habit">
      {/* ── Theme tabs ── */}
      <div className="msg-theme-tabs">
        {THEMES.map(t => {
          const Icon = t.icon;
          const count = messages.filter(m => m.themeId === t.id).length;
          const hasUrgent = messages.some(m => m.themeId === t.id && m.priority === 'urgent');
          return (
            <button
              key={t.id}
              className={`msg-theme-tab ${activeTheme === t.id ? 'active' : ''}`}
              onClick={() => setActiveTheme(t.id)}
              style={{ '--theme-color': t.color } as React.CSSProperties}
            >
              <Icon size={18} />
              <span className="msg-theme-label">{t.label}</span>
              <span className="msg-theme-count">{count}</span>
              {hasUrgent && <AlertCircle size={12} className="msg-theme-urgent" />}
            </button>
          );
        })}
      </div>

      {/* ── Active theme header ── */}
      <div className="msg-theme-header" style={{ borderLeftColor: theme.color }}>
        <div className="msg-theme-header-icon" style={{ background: theme.color }}>
          <ThemeIcon size={20} color="white" />
        </div>
        <div>
          <h2>{theme.label}</h2>
          <p>{theme.desc}</p>
        </div>
      </div>

      {/* ── Messages ── */}
      <div className="msg-messages-list">
        {themeMessages.length === 0 ? (
          <div className="msg-empty-theme">
            <ThemeIcon size={40} strokeWidth={1} />
            <p>Aucun message dans ce thème.</p>
            <span>Soyez le premier à écrire.</span>
          </div>
        ) : (
          <AnimatePresence>
            {themeMessages.map(msg => (
              <motion.div
                key={msg.id}
                className={`msg-themed-item ${msg.priority === 'urgent' ? 'urgent' : ''}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -20 }}
              >
                {msg.priority === 'urgent' && (
                  <div className="msg-urgent-badge"><AlertCircle size={12} /> Urgent</div>
                )}
                <div className="msg-themed-top">
                  <div className="msg-themed-avatar" style={{ background: theme.color }}>
                    {msg.authorInitials}
                  </div>
                  <div className="msg-themed-author">
                    <strong>{msg.author}</strong>
                    <span>{msg.date} · {msg.time}</span>
                  </div>
                  <button className="msg-themed-delete" onClick={() => handleDelete(msg.id)} title="Supprimer">
                    <Trash2 size={14} />
                  </button>
                </div>
                <p className="msg-themed-text">{msg.text}</p>
              </motion.div>
            ))}
          </AnimatePresence>
        )}
      </div>

      {/* ── Compose ── */}
      <div className="msg-compose">
        <div className="msg-compose-row">
          <div className="msg-avatar-small" style={{ background: theme.color }}>{authorInitials}</div>
          <div className="msg-compose-inputs">
            <textarea
              placeholder={`Nouveau message — ${theme.label}...`}
              value={newText}
              onChange={e => setNewText(e.target.value)}
              onKeyDown={handleKeyDown}
              rows={2}
            />
            <div className="msg-compose-actions">
              <label className="msg-priority-toggle">
                <input type="checkbox" checked={priority === 'urgent'} onChange={e => setPriority(e.target.checked ? 'urgent' : 'normal')} />
                <AlertCircle size={14} />
                Urgent
              </label>
              <button className="msg-send-btn" onClick={handleSend} disabled={!newText.trim()}>
                <Send size={16} /> Envoyer
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  if (noLayout) return content;
  return <Layout title="Messagerie" showBack>{content}</Layout>;
};

export default Messages;
