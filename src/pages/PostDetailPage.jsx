import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { usePosts } from '../context/PostsContext';
import { useAuth } from '../context/AuthContext';
import Avatar from '../components/Avatar';
import PostActions from '../components/PostActions';
import ConfirmDialog from '../components/ConfirmDialog';
import { formatDateTime } from '../utils/format';
import './PostDetail.css';

export default function PostDetailPage() {
  const { postId } = useParams();
  const navigate = useNavigate();
  const { getPost, loadPost, updatePost, deletePost, addComment, updateComment, deleteComment } = usePosts();
  const { currentUser } = useAuth();

  const post = getPost(postId);

  const [pageLoading, setPageLoading] = useState(true);
  const [error, setError] = useState('');
  const [commentText, setCommentText] = useState('');
  const [editingCommentId, setEditingCommentId] = useState(null);
  const [editText, setEditText] = useState('');
  const [editingPost, setEditingPost] = useState(false);
  const [postText, setPostText] = useState('');
  const [confirmDeletePost, setConfirmDeletePost] = useState(false);
  const [confirmDeleteComment, setConfirmDeleteComment] = useState(null);

  useEffect(() => {
    setPageLoading(true);
    loadPost(postId)
      .catch((err) => setError(err.message))
      .finally(() => setPageLoading(false));
  }, [postId, loadPost]);

  if (!post) {
    if (pageLoading) return <p className="page-subtitle">Loading post…</p>;

    return (
      <div className="empty-state">
        <h3>This post is gone</h3>
        <p>{error || 'It may have been deleted.'}</p>
        <Link to="/" className="btn btn-secondary">Back to home</Link>
      </div>
    );
  }

  const author = post.author;
  const isOwner = currentUser?.id === post.authorId;

  async function handleAddComment(e) {
    e.preventDefault();
    if (!commentText.trim()) return;
    setError('');
    try {
      await addComment(post.id, currentUser.id, commentText.trim());
      setCommentText('');
    } catch (err) {
      setError(err.message);
    }
  }

  function startEditComment(c) {
    setEditingCommentId(c.id);
    setEditText(c.body);
  }

  async function saveEditComment(commentId) {
    if (!editText.trim()) return;
    setError('');
    try {
      await updateComment(post.id, commentId, editText.trim());
      setEditingCommentId(null);
    } catch (err) {
      setError(err.message);
    }
  }

  async function confirmDeleteCommentNow() {
    const commentId = confirmDeleteComment;
    setConfirmDeleteComment(null);
    setError('');
    try {
      await deleteComment(post.id, commentId);
    } catch (err) {
      setError(err.message);
    }
  }

  function startEditPost() {
    setPostText(post.body);
    setEditingPost(true);
  }

  async function saveEditPost() {
    if (!postText.trim()) return;
    setError('');
    try {
      await updatePost(post.id, { body: postText.trim(), image: null });
      setEditingPost(false);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDeletePost() {
    setConfirmDeletePost(false);
    setError('');
    try {
      await deletePost(post.id);
      navigate('/');
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="page-narrow">
      <Link to="/" className="back-link">&larr; Back</Link>

      {error && <div className="form-error-banner">{error}</div>}

      <article className="post-detail">
        <div className="post-detail-header">
          <Link to={`/profile/${author?.id}`}>
            <Avatar user={author} size={44} />
          </Link>
          <div>
            <Link to={`/profile/${author?.id}`} className="post-detail-author">{author?.name}</Link>
            <div className="post-detail-date">@{author?.username} · {formatDateTime(post.createdAt)}</div>
          </div>

          {isOwner && (
            <div className="post-detail-actions">
              <button className="icon-btn" aria-label="Edit post" onClick={startEditPost}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
                  <path d="M12 20h9" strokeLinecap="round" />
                  <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" strokeLinejoin="round" />
                </svg>
              </button>
              <button className="icon-btn danger" aria-label="Delete post" onClick={() => setConfirmDeletePost(true)}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
                  <path d="M4 7h16M9 7V4h6v3m-8 0 1 13h8l1-13" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </div>
          )}
        </div>

        {editingPost ? (
          <div className="post-detail-edit">
            <textarea value={postText} onChange={(e) => setPostText(e.target.value)} rows={4} autoFocus />
            <div className="comment-edit-actions">
              <button className="btn btn-ghost btn-sm" onClick={() => setEditingPost(false)}>Cancel</button>
              <button className="btn btn-primary btn-sm" onClick={saveEditPost}>Save</button>
            </div>
          </div>
        ) : (
          <p className="post-detail-body">{post.body}</p>
        )}

        {post.image && <img src={post.image} alt="" className="post-detail-image" />}

        <div className="post-detail-footer">
          <PostActions post={post} showDetails={false} />
        </div>
      </article>

      <section className="comments-section">
        <h2 className="comments-heading">
          {post.comments.length} {post.comments.length === 1 ? 'Comment' : 'Comments'}
        </h2>

        <form className="comment-form" onSubmit={handleAddComment}>
          <Avatar user={currentUser} size={34} />
          <div className="comment-form-input-wrap">
            <textarea
              placeholder="Add a comment..."
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              rows={2}
            />
            <div className="comment-form-actions">
              <button type="submit" className="btn btn-primary btn-sm" disabled={!commentText.trim()}>
                Comment
              </button>
            </div>
          </div>
        </form>

        <div className="comment-thread">
          {post.comments.map((c) => {
            const commentAuthor = c.author;
            const isCommentOwner = currentUser?.id === c.authorId;
            const isEditing = editingCommentId === c.id;

            return (
              <div className="comment-item" key={c.id}>
                <div className="comment-thread-line" aria-hidden="true" />
                <Avatar user={commentAuthor} size={30} />
                <div className="comment-item-body">
                  <div className="comment-item-meta">
                    <span className="comment-item-name">{commentAuthor?.name}</span>
                    <span className="feed-item-dot">·</span>
                    <span className="comment-item-date">{formatDateTime(c.createdAt)}</span>
                  </div>

                  {isEditing ? (
                    <div className="comment-edit">
                      <textarea
                        value={editText}
                        onChange={(e) => setEditText(e.target.value)}
                        rows={2}
                        autoFocus
                      />
                      <div className="comment-edit-actions">
                        <button className="btn btn-ghost btn-sm" onClick={() => setEditingCommentId(null)}>Cancel</button>
                        <button className="btn btn-primary btn-sm" onClick={() => saveEditComment(c.id)}>Save</button>
                      </div>
                    </div>
                  ) : (
                    <p className="comment-item-text">{c.body}</p>
                  )}

                  {isCommentOwner && !isEditing && (
                    <div className="comment-item-actions">
                      <button className="comment-action-link" onClick={() => startEditComment(c)}>Edit</button>
                      <button className="comment-action-link danger" onClick={() => setConfirmDeleteComment(c.id)}>Delete</button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <ConfirmDialog
        open={confirmDeletePost}
        title="Delete this post?"
        message="This can't be undone. The post and all its comments will be removed."
        onConfirm={handleDeletePost}
        onCancel={() => setConfirmDeletePost(false)}
      />

      <ConfirmDialog
        open={!!confirmDeleteComment}
        title="Delete this comment?"
        message="This can't be undone."
        onConfirm={confirmDeleteCommentNow}
        onCancel={() => setConfirmDeleteComment(null)}
      />
    </div>
  );
}