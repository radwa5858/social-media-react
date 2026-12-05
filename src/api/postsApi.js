import { request } from './client';

function toFormData({ body, image }) {
  const formData = new FormData();
  formData.append('body', body);
  if (image instanceof File) formData.append('image', image);
  return formData;
}

export const getFeedRequest = (only = 'all', page = 1, limit = 20) =>
  request(`/posts/feed?only=${only}&page=${page}&limit=${limit}`);

export const getPostRequest = (postId) => request(`/posts/${postId}`);

export const createPostRequest = (post) =>
  request('/posts', { method: 'POST', body: toFormData(post) });

export const updatePostRequest = (postId, post) =>
  request(`/posts/${postId}`, { method: 'PUT', body: toFormData(post) });

export const deletePostRequest = (postId) =>
  request(`/posts/${postId}`, { method: 'DELETE' });

export const toggleLikeRequest = (postId) =>
  request(`/posts/${postId}/like`, { method: 'PUT' });

export const getCommentsRequest = (postId) =>
  request(`/posts/${postId}/comments`);

export const addCommentRequest = (postId, content) =>
  request(`/posts/${postId}/comments`, { method: 'POST', body: { content } });

export const updateCommentRequest = (postId, commentId, content) =>
  request(`/posts/${postId}/comments/${commentId}`, { method: 'PUT', body: { content } });

export const deleteCommentRequest = (postId, commentId) =>
  request(`/posts/${postId}/comments/${commentId}`, { method: 'DELETE' });

export const toggleBookmarkRequest = (postId) =>
  request(`/posts/${postId}/bookmark`, { method: 'PUT' });