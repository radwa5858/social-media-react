import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { usePosts } from '../context/PostsContext';
import { useAuth } from '../context/AuthContext';
import { sortByNewest } from '../utils/format';
import { getProfileRequest } from '../api/authApi';
import { getUserProfileRequest, toggleFollowRequest } from '../api/usersApi';
import Avatar from '../components/Avatar';
import Icon from '../components/Icon';
import PostCard from '../components/PostCard';
import './Profile.css';

const countOf = (count, list) => count ?? (Array.isArray(list) ? list.length : 0);

function mapProfile(u) {
  return {
    ...u,
    id: u._id ?? u.id,
    avatar: u.photo ?? null,
    avatarColor: '#213a7b',
    cover: u.cover ?? null,
    followersCount: countOf(u.followersCount, u.followers),
    followingCount: countOf(u.followingCount, u.following),
    bookmarksCount: countOf(u.bookmarksCount, u.bookmarks),
    postsCount: countOf(u.postsCount, u.posts),
    isFollowing: u.isFollowing ?? false,
  };
}

export default function ProfilePage() {
  const { userId } = useParams();
  const {
    posts,
    loading: postsLoading,
    error: postsError,
    loadUserPosts,
    loadSavedPosts,
  } = usePosts();
  const { currentUser, updateProfile } = useAuth();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [following, setFollowing] = useState(false);
  const [tab, setTab] = useState('posts');

  const isOwnProfile = currentUser?.id === userId;

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');
    setTab('posts');

    const request = isOwnProfile ? getProfileRequest() : getUserProfileRequest(userId);

    request
      .then(({ data }) => {
        if (cancelled) return;
        const profile = mapProfile(data.user ?? data);
        setUser(profile);
        setFollowing(profile.isFollowing);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [userId, isOwnProfile]);

  useEffect(() => {
    if (tab === 'saved') {
      loadSavedPosts().then((saved) => updateProfile({ savedPostIds: saved.map((p) => p.id) }));
    } else {
      loadUserPosts(userId);
    }
  }, [tab, userId, loadUserPosts, loadSavedPosts, updateProfile]);

  if (loading) return <p className="page-subtitle">Loading profile…</p>;

  if (!user) {
    return (
      <div className="empty-state page-narrow">
        <h3>User not found</h3>
        <p>{error}</p>
        <Link to="/" className="btn btn-secondary">Back to home</Link>
      </div>
    );
  }

  const sorted = sortByNewest(posts);
  const activePosts = tab === 'posts' ? sorted.filter((p) => p.authorId === userId) : sorted;
  const postsCount = Math.max(user.postsCount, tab === 'posts' ? activePosts.length : 0);
  const savedCount = Math.max(user.bookmarksCount, tab === 'saved' ? activePosts.length : 0);

  async function handleToggleFollow() {
    const next = !following;
    setFollowing(next);
    setUser((u) => ({ ...u, followersCount: u.followersCount + (next ? 1 : -1) }));

    try {
      await toggleFollowRequest(user.id);
    } catch {
      setFollowing(!next);
      setUser((u) => ({ ...u, followersCount: u.followersCount + (next ? -1 : 1) }));
    }
  }

  return (
    <div className="profile-page">
      <div
        className="profile-cover"
        style={user.cover ? { backgroundImage: `url(${user.cover})` } : undefined}
      />

      <section className="profile-card">
        <div className="profile-card-top">
          <div className="profile-id">
            <div className="profile-avatar">
              <Avatar user={user} size={112} />
            </div>
            <div>
              <h1 className="profile-name">{user.name}</h1>
              <p className="profile-handle">@{user.username}</p>
              <span className="profile-badge">
                <Icon name="users" size={14} />
                Route Posts member
              </span>
            </div>
          </div>

          <div className="profile-stats">
            <div className="profile-stat">
              <span className="profile-stat-label">Followers</span>
              <span className="profile-stat-num">{user.followersCount}</span>
            </div>
            <div className="profile-stat">
              <span className="profile-stat-label">Following</span>
              <span className="profile-stat-num">{user.followingCount}</span>
            </div>
            {isOwnProfile && (
              <div className="profile-stat">
                <span className="profile-stat-label">Bookmarks</span>
                <span className="profile-stat-num">{savedCount}</span>
              </div>
            )}
          </div>
        </div>

        <div className="profile-actions">
          {isOwnProfile ? (
            <Link to="/settings" className="btn btn-secondary btn-sm">Account settings</Link>
          ) : (
            <button
              className={following ? 'btn btn-secondary btn-sm' : 'btn btn-primary btn-sm'}
              onClick={handleToggleFollow}
            >
              {following ? 'Following' : 'Follow'}
            </button>
          )}
        </div>

        <div className="profile-grid">
          <div className="profile-about">
            <h2 className="profile-about-title">About</h2>
            {user.email && (
              <p className="profile-about-row">
                <Icon name="mail" size={17} />
                {user.email}
              </p>
            )}
            <p className="profile-about-row">
              <Icon name="users" size={17} />
              Active on Route Posts
            </p>
            {user.bio && <p className="profile-bio">{user.bio}</p>}
          </div>

          <div className="profile-counts">
            <div className="profile-count">
              <span className="profile-count-label">My posts</span>
              <span className="profile-count-num">{postsCount}</span>
            </div>
            {isOwnProfile && (
              <div className="profile-count">
                <span className="profile-count-label">Saved posts</span>
                <span className="profile-count-num">{savedCount}</span>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="profile-tabs-bar">
        <div className="profile-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'posts'}
            className={'profile-tab' + (tab === 'posts' ? ' active' : '')}
            onClick={() => setTab('posts')}
          >
            <Icon name="feed" size={17} />
            {isOwnProfile ? 'My Posts' : 'Posts'}
          </button>

          {isOwnProfile && (
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'saved'}
              className={'profile-tab' + (tab === 'saved' ? ' active' : '')}
              onClick={() => setTab('saved')}
            >
              <Icon name="bookmark" size={17} />
              Saved
            </button>
          )}
        </div>

        <span className="profile-tab-count">{activePosts.length}</span>
      </section>

      {postsLoading && <p className="page-subtitle">Loading posts…</p>}
      {postsError && <div className="form-error-banner">{postsError}</div>}

      {!postsLoading && !postsError && activePosts.length === 0 && (
        <div className="empty-state">
          <h3>{tab === 'saved' ? 'Nothing saved yet' : 'No posts yet'}</h3>
          {tab === 'posts' && isOwnProfile && (
            <>
              <p>Your posts will show up here.</p>
              <Link to="/" className="btn btn-primary">Write your first post</Link>
            </>
          )}
          {tab === 'saved' && <p>Posts you save will show up here.</p>}
        </div>
      )}

      {!postsLoading && activePosts.length > 0 && (
        <div className="profile-posts">
          {activePosts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      )}
    </div>
  );
}