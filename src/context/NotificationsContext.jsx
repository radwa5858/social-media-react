import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { useAuth } from './AuthContext';
import {
  getNotificationsRequest,
  getUnreadCountRequest,
  markReadRequest,
  markAllReadRequest,
} from '../api/notificationsApi';

const NotificationsContext = createContext(null);

function mapNotification(n) {
  const kind = String(n.type ?? '').toLowerCase();
  const type = kind.includes('like')
    ? 'like'
    : kind.includes('comment')
    ? 'comment'
    : kind.includes('follow')
    ? 'follow'
    : 'other';
  const user = n.actor ?? n.sender ?? n.from ?? n.user ?? {};

  return {
    id: n.id ?? n._id,
    type,
    message: n.message ?? '',
    from: {
      ...user,
      id: user._id ?? user.id,
      avatar: user.photo ?? null,
      avatarColor: '#213a7b',
    },
    postId: n.entityId ?? n.postId ?? n.post?._id ?? n.post?.id ?? n.entity?._id ?? null,
    createdAt: n.createdAt,
    read: n.isRead ?? n.read ?? false,
  };
}

export function NotificationsProvider({ children }) {
  const { currentUser } = useAuth();
  const userId = currentUser?.id;

  const [notifications, setNotifications] = useState([]);
  const [unreadTotal, setUnreadTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const refreshUnread = useCallback(async () => {
    try {
      const { data } = await getUnreadCountRequest();
      const value = data?.unreadCount ?? data?.count ?? data;
      setUnreadTotal(typeof value === 'number' ? value : 0);
    } catch {
      setUnreadTotal(0);
    }
  }, []);

  const loadNotifications = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await getNotificationsRequest();
      const list = Array.isArray(data) ? data : data.notifications ?? [];
      setNotifications(list.map(mapNotification));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (userId) {
      refreshUnread();
    } else {
      setNotifications([]);
      setUnreadTotal(0);
    }
  }, [userId, refreshUnread]);

  const markRead = useCallback(async (notificationId) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === notificationId ? { ...n, read: true } : n))
    );
    setUnreadTotal((count) => Math.max(0, count - 1));
    try {
      await markReadRequest(notificationId);
    } catch {
      return;
    }
  }, []);

  const markAllRead = useCallback(async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    setUnreadTotal(0);
    try {
      await markAllReadRequest();
    } catch {
      loadNotifications();
      refreshUnread();
    }
  }, [loadNotifications, refreshUnread]);

  const unreadCount = useCallback(() => unreadTotal, [unreadTotal]);

  return (
    <NotificationsContext.Provider
      value={{
        notifications,
        loading,
        error,
        loadNotifications,
        markAllRead,
        markRead,
        unreadCount,
      }}
    >
      {children}
    </NotificationsContext.Provider>
  );
}

export function useNotifications() {
  const ctx = useContext(NotificationsContext);
  if (!ctx) throw new Error('useNotifications must be used within NotificationsProvider');
  return ctx;
}