import { createContext, useContext, useState, useCallback, useRef, useEffect, type ReactNode } from 'react';
import type { StaffNotification } from '../types';

interface NotificationCtx {
  notifications: StaffNotification[];
  addNotification: (n: Omit<StaffNotification, 'id' | 'createdAt' | 'read'>) => void;
  markRead: (id: string) => void;
  dismissAll: () => void;
  unreadCount: number;
}

const NotificationContext = createContext<NotificationCtx | null>(null);

export function NotificationProvider({ children }: { children: ReactNode }) {
  const [notifications, setNotifications] = useState<StaffNotification[]>([
    {
      id: 'mock-1',
      type: 'vital_alert',
      title: 'Alerte Signes Vitaux',
      message: 'Tension élevée détectée pour M. Schmid (165/95).',
      severity: 'danger',
      createdAt: new Date().toISOString(),
      read: false,
    },
    {
      id: 'mock-2',
      type: 'tour_reminder',
      title: 'Rappel de Tournée',
      message: 'Votre tournée de l\'après-midi commence dans 15 minutes.',
      severity: 'info',
      createdAt: new Date().toISOString(),
      read: false,
    }
  ]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const addNotification = useCallback((n: Omit<StaffNotification, 'id' | 'createdAt' | 'read'>) => {
    const notif: StaffNotification = {
      ...n,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      read: false,
    };
    setNotifications(prev => [notif, ...prev].slice(0, 50));

    // Auto-dismiss non-danger notifications after 8s
    if (n.severity !== 'danger') {
      setTimeout(() => {
        setNotifications(prev => prev.map(p => p.id === notif.id ? { ...p, read: true } : p));
      }, 8000);
    }
  }, []);

  const markRead = useCallback((id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  }, []);

  const dismissAll = useCallback(() => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  }, []);

  const unreadCount = notifications.filter(n => !n.read).length;

  // Periodic check for reminders (every 5 min)
  useEffect(() => {
    timerRef.current = setInterval(() => {
      const now = new Date();
      const hour = now.getHours();
      if (hour === 8 || hour === 13) {
        addNotification({
          type: 'tour_reminder',
          title: 'Rappel de tournée',
          message: hour === 8 ? 'Tournée du matin — bonne journée !' : 'Tournée de l\'après-midi — bon courage !',
          severity: 'info',
        });
      }
    }, 5 * 60 * 1000);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [addNotification]);

  return (
    <NotificationContext.Provider value={{ notifications, addNotification, markRead, dismissAll, unreadCount }}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const ctx = useContext(NotificationContext);
  if (!ctx) throw new Error('useNotifications must be used within NotificationProvider');
  return ctx;
}

export default NotificationContext;
