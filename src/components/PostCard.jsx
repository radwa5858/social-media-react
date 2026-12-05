import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { usePosts } from '../context/PostsContext';
import { useAuth } from '../context/AuthContext';
import Avatar from './Avatar';
import Icon from './Icon';
import PostActions from './PostActions';
import { formatDate } from '../utils/format';
import './PostCard.css';

export default function PostCard({ post }) {
  const { updatePost, deletePost } = usePosts();
  const { currentUser } = useAuth();

  const author = post.author;
  const isOwner = post.authorId === currentUser?.id;

  const [menuOpen, setMenuOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(post.body);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const menuRef = useRef(null);

  useEffect(() => {
    if (!menuOpen) return undefined;

    function handleClick(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    }

    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [menuOpen]);

  function startEdit() {
    setText(post.body);
    setError('');
    setEditing(true);
    setMenuOpen(false);
  }

  async function handleSave() {
    if (!text.trim()) {
      setError('Post can’t be empty.');
      return;
    }

    setBusy(true);
    setError('');
    try {
      await updatePost(post.id, { body: text.trim(), image: null });
      setEditing(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete() {
    setBusy(true);
    setError('');
    try {
      await deletePost(post.id);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <article className="post-card">
      <header className="post-card-header">
        <Link to={`/profile/${author?.id}`}>
          <Avatar user={author} size={42} />
        </Link>

        <div className="post-card-who">
          <Link to={`/profile/${author?.id}`} className="post-card-name">
            {author?.name}
          </Link>
          <span className="post-card-meta">@{author?.username}</span>
          <span className="post-card-meta">{formatDate(post.createdAt)}</span>
        </div>

        {isOwner && (
          <div className="post-card-menu" ref={menuRef}>
            <button
              type="button"
              className="icon-btn"
              onClick={() => setMenuOpen((open) => !open)}
              aria-label="Post options"
              aria-expanded={menuOpen}
            >
              <Icon name="dots" size={20} />
            </button>

            {menuOpen && (
              <div className="post-card-dropdown" role="menu">
                <button type="button" role="menuitem" onClick={startEdit}>
                  <Icon name="edit" size={16} />
                  Edit
                </button>
                <button
                  type="button"
                  role="menuitem"
                  className="danger"
                  onClick={() => {
                    setMenuOpen(false);
                    setError('');
                    setConfirmOpen(true);
                  }}
                >
                  <Icon name="trash" size={16} />
                  Delete
                </button>
              </div>
            )}
          </div>
        )}
      </header>

      {editing ? (
        <div className="post-card-edit">
          <textarea value={text} onChange={(e) => setText(e.target.value)} rows={4} />
          {error && <p className="post-card-error">{error}</p>}
          <div className="post-card-edit-actions">
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => setEditing(false)}>
              Cancel
            </button>
            <button type="button" className="btn btn-primary btn-sm" onClick={handleSave} disabled={busy}>
              {busy ? 'Saving…' : 'Save'}
            </button>
          </div>
        </div>
      ) : (
        <>
          {post.body && <p className="post-card-body">{post.body}</p>}
          {post.image && (
            <Link to={`/post/${post.id}`}>
              <img src={post.image} alt="" className="post-card-image" />
            </Link>
          )}
        </>
      )}

      <PostActions post={post} />

      {confirmOpen && (
        <div className="dialog-backdrop" onClick={() => !busy && setConfirmOpen(false)}>
          <div className="dialog-box" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <h3 className="dialog-title">Delete post?</h3>
            <p className="dialog-message">This can’t be undone.</p>
            {error && <p className="post-card-error">{error}</p>}
            <div className="dialog-actions">
              <button type="button" className="btn btn-secondary" onClick={() => setConfirmOpen(false)} disabled={busy}>
                Cancel
              </button>
              <button type="button" className="btn btn-danger" onClick={handleDelete} disabled={busy}>
                {busy ? 'Deleting…' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </article>
  );
}