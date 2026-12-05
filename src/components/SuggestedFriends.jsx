import { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getSuggestionsRequest, toggleFollowRequest } from '../api/usersApi';
import Avatar from './Avatar';
import Icon from './Icon';
import './SuggestedFriends.css';

function mapPerson(u) {
  return {
    ...u,
    id: u._id ?? u.id,
    avatar: u.photo ?? null,
    avatarColor: '#213a7b',
    followersCount: u.followersCount ?? (Array.isArray(u.followers) ? u.followers.length : 0),
    mutual: u.mutualFollowersCount ?? u.mutualCount ?? u.mutual ?? 0,
  };
}

export default function SuggestedFriends() {
  const { currentUser } = useAuth();
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [followingIds, setFollowingIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    getSuggestionsRequest()
      .then(({ data }) => {
        if (cancelled) return;
        const list = Array.isArray(data) ? data : data.suggestions ?? data.users ?? [];
        setSuggestions(list.map(mapPerson));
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
  }, []);

  const people = useMemo(() => {
    return suggestions
      .filter((u) => u.id !== currentUser?.id)
      .filter(
        (u) =>
          (u.name ?? '').toLowerCase().includes(query.toLowerCase()) ||
          (u.username ?? '').toLowerCase().includes(query.toLowerCase())
      );
  }, [suggestions, currentUser, query]);

  async function handleToggleFollow(person) {
    const nowFollowing = !followingIds.includes(person.id);

    setFollowingIds((prev) =>
      nowFollowing ? [...prev, person.id] : prev.filter((id) => id !== person.id)
    );

    try {
      await toggleFollowRequest(person.id);
    } catch {
      setFollowingIds((prev) =>
        nowFollowing ? prev.filter((id) => id !== person.id) : [...prev, person.id]
      );
    }
  }

  return (
    <aside className="suggested-friends">
      <div className="suggested-friends-header">
        <h2 className="suggested-friends-title">
          <Icon name="users" size={20} />
          Suggested Friends
        </h2>
        <span className="suggested-friends-count">{people.length}</span>
      </div>

      <div className="suggested-friends-search">
        <Icon name="search" size={16} />
        <input
          type="text"
          placeholder="Search friends..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Search friends"
        />
      </div>

      <div className="suggested-friends-list">
        {loading && <p className="suggested-friends-empty">Loading…</p>}
        {error && <p className="suggested-friends-empty">{error}</p>}

        {!loading && !error && people.length === 0 && (
          <p className="suggested-friends-empty">
            {query ? 'No one matches that search.' : 'No suggestions right now.'}
          </p>
        )}

        {people.map((person) => {
          const following = followingIds.includes(person.id);
          return (
            <div className="suggested-friend" key={person.id}>
              <div className="suggested-friend-row">
                <Link to={`/profile/${person.id}`} className="suggested-friend-avatar">
                  <Avatar user={person} size={44} />
                </Link>

                <div className="suggested-friend-info">
                  <Link to={`/profile/${person.id}`} className="suggested-friend-name">{person.name}</Link>
                  <span className="suggested-friend-meta">@{person.username}</span>
                </div>

                <button
                  className={'suggested-friend-btn' + (following ? ' following' : '')}
                  onClick={() => handleToggleFollow(person)}
                >
                  {!following && <Icon name="userPlus" size={15} />}
                  {following ? 'Following' : 'Follow'}
                </button>
              </div>

              <div className="suggested-friend-chips">
                <span className="suggested-friend-chip">
                  {person.followersCount} follower{person.followersCount === 1 ? '' : 's'}
                </span>
                {person.mutual > 0 && (
                  <span className="suggested-friend-chip mutual">{person.mutual} mutual</span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </aside>
  );
}