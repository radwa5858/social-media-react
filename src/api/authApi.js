import { request } from './client';

export const signupRequest = (payload) =>
  request('/users/signup', { method: 'POST', body: payload, auth: false });

export const signinRequest = ({ email, password }) =>
  request('/users/signin', { method: 'POST', body: { email, password }, auth: false });

export const getProfileRequest = () => request('/users/profile-data');

export const changePasswordRequest = ({ password, newPassword }) =>
  request('/users/change-password', {
    method: 'PATCH',
    body: { password, newPassword },
  });