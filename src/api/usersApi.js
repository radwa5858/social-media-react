import { request } from './client';

export const getUserProfileRequest = (userId) => request(`/users/${userId}/profile`);

export const getUserPostsRequest = (userId) => request(`/users/${userId}/posts`);

export const getBookmarksRequest = () => request('/users/bookmarks');

export const toggleFollowRequest = (userId) =>
  request(`/users/${userId}/follow`, { method: 'PUT' });

export const getSuggestionsRequest = () => request('/users/suggestions');