import { useRef, useState } from 'react';
import { usePosts } from '../context/PostsContext';
import { useAuth } from '../context/AuthContext';
import Avatar from './Avatar';
import Icon from './Icon';
import './PostComposer.css';

export default function PostComposer() {
  const { createPost } = usePosts();
  const { currentUser } = useAuth();

  const [body, setBody] = useState('');
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const fileRef = useRef(null);

  const firstName = currentUser?.name?.split(' ')[0];

  function handleFile(e) {
    const file = e.target.files[0];
    if (!file) return;
    setImage(file);
    setPreview(URL.createObjectURL(file));
  }

  function removeImage() {
    if (preview) URL.revokeObjectURL(preview);
    setImage(null);
    setPreview('');
    if (fileRef.current) fileRef.current.value = '';
  }

  async function handleSubmit(ev) {
    ev.preventDefault();
    if (loading) return;

    if (!body.trim() && !image) {
      setError('Write something or add a photo.');
      return;
    }

    setError('');
    setLoading(true);
    try {
      await createPost(currentUser.id, { body: body.trim(), image });
      setBody('');
      removeImage();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="composer" onSubmit={handleSubmit}>
      <div className="composer-head">
        <Avatar user={currentUser} size={44} />
        <div className="composer-who">
          <strong>{currentUser?.name}</strong>
          <span className="composer-privacy">
            <Icon name="globe" size={14} />
            Public
          </span>
        </div>
      </div>

      <textarea
        className="composer-input"
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder={`What's on your mind, ${firstName}?`}
        rows={5}
      />

      {preview && (
        <div className="composer-preview">
          <img src={preview} alt="Selected" />
          <button type="button" onClick={removeImage} aria-label="Remove photo">
            ✕
          </button>
        </div>
      )}

      {error && (
        <p className="composer-error" role="alert">
          {error}
        </p>
      )}

      <div className="composer-footer">
        <button type="button" className="composer-tool" onClick={() => fileRef.current.click()}>
          <Icon name="image" size={18} />
          Photo
        </button>

        <button type="submit" className="composer-submit" disabled={loading}>
          {loading ? 'Posting…' : 'Post'}
          <Icon name="send" size={16} />
        </button>
      </div>

      <input ref={fileRef} type="file" accept="image/*" hidden onChange={handleFile} />
    </form>
  );
}