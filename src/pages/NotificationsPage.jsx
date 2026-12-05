import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useNotifications } from '../context/NotificationsContext';
import { formatDateTime, sortByNewest } from '../utils/format';
import Avatar from '../components/Avatar';
import './Notifications.css';

const verbs = {
  like: 'liked your post',
  comment: 'commented on your post',
  follow: 'started following you',
};

export default function NotificationsPage() {
  const { notifications, loading, error, loadNotifications, markAllRead, markRead } = useNotifications();
  const [tab, setTab] = useState('all');

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  const all = sortByNewest(notifications);
  const list = tab === 'unread' ? all.filter((n) => !n.read) : all;

  return (
    <div className="page-narrow">
      <header className="notifications-header">
        <div>
          <h1 className="page-title">Notifications</h1>
          <p className="page-subtitle">Likes, comments, and new followers.</p>
        </div>
        <button className="btn btn-secondary btn-sm" onClick={markAllRead}>
          Mark all as read
        </button>
      </header>

      <div className="notifications-tabs">
        <button
          className={'notifications-tab' + (tab === 'all' ? ' active' : '')}
          onClick={() => setTab('all')}
        >
          All
        </button>
        <button
          className={'notifications-tab' + (tab === 'unread' ? ' active' : '')}
          onClick={() => setTab('unread')}
        >
          Unread
        </button>
      </div>

      {loading && <p className="page-subtitle">Loading notifications…</p>}
      {error && <div className="form-error-banner">{error}</div>}

      {!loading && !error && list.length === 0 && (
        <div className="empty-state">
          <h3>{tab === 'unread' ? "You're all caught up" : 'No notifications yet'}</h3>
          <p>{tab === 'unread' ? 'New activity will show up here.' : 'Likes, comments, and follows will show up here.'}</p>
        </div>
      )}

      {!loading && list.length > 0 && (
        <div className="notifications-list">
          {list.map((n) => {
            const to = n.type === 'follow' ? `/profile/${n.from.id}` : n.postId ? `/post/${n.postId}` : '/';

            return (
              <Link
                to={to}
                key={n.id}
                className={'notification-item' + (n.read ? '' : ' unread')}
                onClick={() => !n.read && markRead(n.id)}
              >
                <Avatar user={n.from} size={38} />
                <div className="notification-body">
                  <p className="notification-text">
                    <span className="notification-name">{n.from.name}</span> {verbs[n.type] ?? n.message}
                  </p>
                  <span className="notification-date">{formatDateTime(n.createdAt)}</span>
                </div>
                {!n.read && <span className="notification-dot" aria-hidden="true" />}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}