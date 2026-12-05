import { createContext, useContext, useState, useCallback } from 'react';
import {
  getFeedRequest,
  getPostRequest,
  createPostRequest,
  updatePostRequest,
  deletePostRequest,
  toggleLikeRequest,
  getCommentsRequest,
  addCommentRequest,
  updateCommentRequest,
  deleteCommentRequest,
} from '../api/postsApi';
import { getUserPostsRequest, getBookmarksRequest } from '../api/usersApi';

const PostsContext = createContext(null);

function mapUser(user = {}) {
  return {
    ...user,
    id: user._id ?? user.id,
    avatar: user.photo ?? null,
    avatarColor: '#213a7b',
  };
}

function mapPost(p) {
  const user = mapUser(p.user ?? p.author);
  const likes = Array.isArray(p.likes) ? p.likes.map((l) => l._id ?? l.id ?? l) : [];
  return {
    id: p.id ?? p._id,
    authorId: user.id,
    author: user,
    body: p.body ?? '',
    image: p.image ?? null,
    likes,
    likesCount: p.likesCount ?? likes.length,
    commentsCount: p.commentsCount ?? p.comments?.length ?? 0,
    shares: p.sharesCount ?? p.shares ?? 0,
    createdAt: p.createdAt,
    comments: [],
  };
}

function mapComment(c) {
  const user = mapUser(c.commentCreator ?? c.user ?? c.author);
  return {
    id: c.id ?? c._id,
    authorId: user.id,
    author: user,
    body: c.content ?? c.body ?? '',
    createdAt: c.createdAt,
  };
}

export function PostsProvider({ children }) {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadList = useCallback(async (fetcher) => {
    setLoading(true);
    setError('');
    try {
      const { data } = await fetcher();
      const list = Array.isArray(data) ? data : data.posts ?? data.bookmarks ?? [];
      const mapped = list.map(mapPost);
      setPosts(mapped);
      return mapped;
    } catch (err) {
      setError(err.message);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  const loadPosts = useCallback((only = 'all') => loadList(() => getFeedRequest(only)), [loadList]);

  const loadUserPosts = useCallback(
    (userId) => loadList(() => getUserPostsRequest(userId)),
    [loadList]
  );

  const loadSavedPosts = useCallback(() => loadList(() => getBookmarksRequest()), [loadList]);

  const refreshComments = useCallback(async (postId) => {
    const { data } = await getCommentsRequest(postId);
    const list = Array.isArray(data) ? data : data.comments ?? [];
    const comments = list.map(mapComment);
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId ? { ...p, comments, commentsCount: comments.length } : p
      )
    );
  }, []);

  const loadPost = useCallback(
    async (postId) => {
      const { data } = await getPostRequest(postId);
      const post = mapPost(data.post ?? data);
      setPosts((prev) =>
        prev.some((p) => p.id === post.id)
          ? prev.map((p) => (p.id === post.id ? { ...p, ...post, comments: p.comments } : p))
          : [...prev, post]
      );
      await refreshComments(post.id);
    },
    [refreshComments]
  );

  const createPost = useCallback(async (authorId, { body, image = null }) => {
    const { data } = await createPostRequest({ body, image });
    const post = mapPost(data.post ?? data);
    setPosts((prev) => [post, ...prev]);
    return post;
  }, []);

  const updatePost = useCallback(async (postId, { body, image }) => {
    await updatePostRequest(postId, { body, image });
    setPosts((prev) => prev.map((p) => (p.id === postId ? { ...p, body } : p)));
  }, []);

  const toggleLike = useCallback(async (postId, userId) => {
    const flip = (list) =>
      list.map((p) => {
        if (p.id !== postId) return p;
        const liked = p.likes.includes(userId);
        return {
          ...p,
          likes: liked ? p.likes.filter((id) => id !== userId) : [...p.likes, userId],
          likesCount: (p.likesCount ?? 0) + (liked ? -1 : 1),
        };
      });

    setPosts(flip);
    try {
      await toggleLikeRequest(postId);
    } catch {
      setPosts(flip);
    }
  }, []);

  const incrementShare = useCallback((postId) => {
    setPosts((prev) =>
      prev.map((p) => (p.id === postId ? { ...p, shares: (p.shares || 0) + 1 } : p))
    );
  }, []);

  const deletePost = useCallback(async (postId) => {
    await deletePostRequest(postId);
    setPosts((prev) => prev.filter((p) => p.id !== postId));
  }, []);

  const addComment = useCallback(
    async (postId, authorId, body) => {
      await addCommentRequest(postId, body);
      await refreshComments(postId);
    },
    [refreshComments]
  );

  const updateComment = useCallback(
    async (postId, commentId, body) => {
      await updateCommentRequest(postId, commentId, body);
      await refreshComments(postId);
    },
    [refreshComments]
  );

  const deleteComment = useCallback(
    async (postId, commentId) => {
      await deleteCommentRequest(postId, commentId);
      await refreshComments(postId);
    },
    [refreshComments]
  );

  const getPost = useCallback((postId) => posts.find((p) => p.id === postId), [posts]);

  return (
    <PostsContext.Provider
      value={{
        posts,
        loading,
        error,
        loadPosts,
        loadUserPosts,
        loadSavedPosts,
        loadPost,
        createPost,
        updatePost,
        deletePost,
        addComment,
        updateComment,
        deleteComment,
        getPost,
        toggleLike,
        incrementShare,
      }}
    >
      {children}
    </PostsContext.Provider>
  );
}

export function usePosts() {
  const ctx = useContext(PostsContext);
  if (!ctx) throw new Error('usePosts must be used within PostsProvider');
  return ctx;
}