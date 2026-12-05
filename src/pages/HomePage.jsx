import { useEffect, useState } from 'react';
import { usePosts } from '../context/PostsContext';
import { useAuth } from '../context/AuthContext';
import Icon from '../components/Icon';
import PostComposer from '../components/PostComposer';
import PostCard from '../components/PostCard';
import SuggestedFriends from '../components/SuggestedFriends';
import { sortByNewest } from '../utils/format';
import './Home.css';

const TABS = [
  { key: 'feed', label: 'Feed', icon: 'feed', only: 'following' },
  { key: 'mine', label: 'My Posts', icon: 'star', only: 'me' },
  { key: 'community', label: 'Community', icon: 'globe', only: 'all' },
  { key: 'saved', label: 'Saved', icon: 'bookmark', only: 'all' },
];

export default function HomePage() {
  const { posts, loading, error, loadPosts } = usePosts();
  const { isPostSaved } = useAuth();
  const [tab, setTab] = useState('feed');

  const current = TABS.find((t) => t.key === tab);

  useEffect(() => {
    loadPosts(current.only);
  }, [current.only, loadPosts]);

  const sorted = sortByNewest(posts);
  const visible = tab === 'saved' ? sorted.filter((p) => isPostSaved(p.id)) : sorted;

  return (
    <div className="home-layout">
      <aside className="home-sidebar">
        <nav className="home-menu" aria-label="Posts">
          {TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              className={'home-menu-item' + (tab === t.key ? ' active' : '')}
              onClick={() => setTab(t.key)}
            >
              <Icon name={t.icon} size={19} />
              {t.label}
            </button>
          ))}
        </nav>
      </aside>

      <div className="home-feed-col">
        <PostComposer />

        {loading && <p className="page-subtitle">Loading posts…</p>}
        {error && <div className="form-error-banner">{error}</div>}

        {!loading && !error && visible.length === 0 && (
          <div className="empty-state">
            <h3>Nothing here yet</h3>
            <p>
              {tab === 'feed'
                ? 'Follow people to see their posts here, or open Community.'
                : 'No posts to show in this section.'}
            </p>
            {tab === 'feed' && (
              <button type="button" className="btn btn-primary" onClick={() => setTab('community')}>
                Open Community
              </button>
            )}
          </div>
        )}

        {!loading && (
          <div className="feed">
            {visible.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        )}
      </div>

      <SuggestedFriends />
    </div>
  );
}