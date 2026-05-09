import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useNotifications } from '../../context/NotificationContext';
import { Bell, X, AlertTriangle, ArrowRightLeft, Clock, Info } from 'lucide-react';
import './NotificationSystem.css';

const iconMap = {
  delay: Clock,
  vital_alert: AlertTriangle,
  transfer_incoming: ArrowRightLeft,
  tour_reminder: Clock,
  info: Info,
};

const severityColors = {
  info: 'var(--cf-info)',
  warning: 'var(--cf-warning)',
  danger: 'var(--cf-danger)',
};

export default function NotificationSystem() {
  const { notifications, markRead, dismissAll, unreadCount } = useNotifications();
  const [isOpen, setIsOpen] = useState(false);
  const unread = notifications.filter(n => !n.read);

  return (
    <div className="ns-wrapper">
      <button 
        className={`ns-bell ${unreadCount > 0 ? 'has-unread' : ''}`}
        onClick={() => setIsOpen(!isOpen)}
      >
        <Bell size={20} />
        {unreadCount > 0 && <span className="ns-badge">{unreadCount}</span>}
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div 
            className="ns-dropdown" 
            initial={{ opacity: 0, y: -10 }} 
            animate={{ opacity: 1, y: 0 }} 
            exit={{ opacity: 0, y: -10 }}
          >
            <div className="ns-header">
              <span>{unreadCount} notification{unreadCount > 1 ? 's' : ''}</span>
              {unreadCount > 0 && (
                <button onClick={dismissAll}><X size={14} /> Tout marquer lu</button>
              )}
            </div>
            
            <div className="ns-list">
              {unread.length > 0 ? (
                unread.slice(0, 8).map(n => {
                  const Icon = iconMap[n.type as keyof typeof iconMap] || Info;
                  return (
                    <div 
                      key={n.id} 
                      className={`ns-item ${n.severity}`} 
                      onClick={() => {
                        markRead(n.id);
                        setIsOpen(false);
                      }} 
                      style={{ '--ns-color': severityColors[n.severity as keyof typeof severityColors] } as React.CSSProperties}
                    >
                      <div className="ns-item-icon"><Icon size={16} /></div>
                      <div className="ns-item-body">
                        <strong>{n.title}</strong>
                        <p>{n.message}</p>
                        <span className="ns-time">
                          {new Date(n.createdAt).toLocaleTimeString('fr-CH', { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="ns-empty">
                  <Bell size={32} opacity={0.2} />
                  <p>Aucune nouvelle notification</p>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
