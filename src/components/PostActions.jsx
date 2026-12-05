import { Link } from 'react-router-dom';
import { usePosts } from '../context/PostsContext';
import { useAuth } from '../context/AuthContext';

const icons = {
  heart: (filled) => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.7">
      <path d="M12 20.5s-7.5-4.6-9.8-9C.6 8 1.6 4.8 4.5 3.7c2.1-.8 4.3 0 5.7 2 .3.4.8 1 1.8 2.5 1-1.5 1.5-2.1 1.8-2.5 1.4-2 3.6-2.8 5.7-2 2.9 1.1 3.9 4.3 2.3 7.8-2.3 4.4-9.8 9-9.8 9Z" strokeLinejoin="round" />
    </svg>
  ),
  like: (filled) => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.7">
      <path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  ),
  comment: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
      <path d="M4 5h16v11H8l-4 4V5Z" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  ),
  share: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
      <path d="M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M16 6l-4-4-4 4M12 2v14" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  bookmark: (filled) => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.7">
      <path d="M6 3h12v18l-6-4-6 4V3Z" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  ),
};

export default function PostActions({ post, showDetails = true }) {
  const { toggleLike, incrementShare } = usePosts();
  const { currentUser, toggleSavePost, isPostSaved } = useAuth();

  const liked = post.likes.includes(currentUser?.id);
  const saved = isPostSaved(post.id);

  function handleLike() {
    toggleLike(post.id, currentUser.id);
  }

  function handleShare() {
    incrementShare(post.id);
    const url = `${window.location.origin}/post/${post.id}`;
    navigator.clipboard?.writeText(url).catch(() => {});
  }

  return (
    <div className="post-actions">
      <div className="post-stats">
        <span className="post-stat-likes">
          <span className="post-stat-icon">{icons.like(true)}</span>
          {post.likesCount} likes
        </span>

        <span className="post-stat-meta">
          <span>{post.shares || 0} shares</span>
          <span>•</span>
          <span>{post.commentsCount} comments</span>
          {showDetails && (
            <Link to={`/post/${post.id}`} className="post-stat-details">
              View details
            </Link>
          )}
        </span>
      </div>

      <div className="post-buttons">
        <button className={'post-action' + (liked ? ' active' : '')} onClick={handleLike} aria-pressed={liked}>
          {icons.like(liked)}
          <span>Like</span>
        </button>

        <Link to={`/post/${post.id}`} className="post-action">
          {icons.comment}
          <span>Comment</span>
        </Link>

        <button className="post-action" onClick={handleShare} title="Copy link">
          {icons.share}
          <span>Share</span>
        </button>

        <button
          className={'post-action post-action-save' + (saved ? ' active' : '')}
          onClick={() => toggleSavePost(post.id)}
          aria-pressed={saved}
          title={saved ? 'Remove from saved' : 'Save post'}
        >
          {icons.bookmark(saved)}
        </button>
      </div>
    </div>
  );
}