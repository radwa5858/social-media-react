import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { setToken, clearToken, getToken } from '../api/client';
import {
  signupRequest,
  signinRequest,
  getProfileRequest,
  changePasswordRequest,
} from '../api/authApi';
import { toggleBookmarkRequest } from '../api/postsApi';

const AuthContext = createContext(null);

function normalizeUser(u) {
  return {
    ...u,
    id: u._id ?? u.id,
    avatar: u.photo ?? u.avatar ?? null,
    cover: u.cover ?? null,
    bio: u.bio ?? '',
    avatarColor: u.avatarColor ?? '#1e3a8a',
    followers: Array.isArray(u.followers) ? u.followers : [],
    following: Array.isArray(u.following) ? u.following : [],
    savedPostIds: Array.isArray(u.savedPostIds) ? u.savedPostIds : [],
  };
}

function toFailure(err) {
  return { ok: false, error: err.message, details: err.details || [] };
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    if (!getToken()) {
      setAuthLoading(false);
      return;
    }

    let cancelled = false;

    getProfileRequest()
      .then(({ data }) => {
        if (!cancelled) setCurrentUser(normalizeUser(data.user ?? data));
      })
      .catch(() => clearToken())
      .finally(() => {
        if (!cancelled) setAuthLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const startSession = useCallback((data) => {
    setToken(data.token);
    setCurrentUser(normalizeUser(data.user));
  }, []);

  const login = useCallback(
    async (email, password) => {
      try {
        const { data } = await signinRequest({ email, password });
        startSession(data);
        return { ok: true };
      } catch (err) {
        return toFailure(err);
      }
    },
    [startSession]
  );

  const signup = useCallback(
    async (payload) => {
      try {
        const { data } = await signupRequest(payload);
        startSession(data);
        return { ok: true };
      } catch (err) {
        return toFailure(err);
      }
    },
    [startSession]
  );

  const logout = useCallback(() => {
    clearToken();
    setCurrentUser(null);
  }, []);

  const changePassword = useCallback(async (currentPassword, newPassword) => {
    try {
      const { data } = await changePasswordRequest({
        password: currentPassword,
        newPassword,
      });
      if (data?.token) setToken(data.token);
      return { ok: true };
    } catch (err) {
      return toFailure(err);
    }
  }, []);

  const toggleSavePost = useCallback(async (postId) => {
    const flip = (prev) => {
      if (!prev) return prev;
      const saved = prev.savedPostIds.includes(postId);
      return {
        ...prev,
        savedPostIds: saved
          ? prev.savedPostIds.filter((id) => id !== postId)
          : [...prev.savedPostIds, postId],
      };
    };

    setCurrentUser(flip);
    try {
      await toggleBookmarkRequest(postId);
    } catch {
      setCurrentUser(flip);
    }
  }, []);

  const isPostSaved = useCallback(
    (postId) => !!currentUser?.savedPostIds.includes(postId),
    [currentUser]
  );

  const updateProfile = useCallback((updates) => {
    setCurrentUser((prev) => (prev ? { ...prev, ...updates } : prev));
  }, []);

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        authLoading,
        login,
        signup,
        logout,
        changePassword,
        updateProfile,
        toggleSavePost,
        isPostSaved,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}