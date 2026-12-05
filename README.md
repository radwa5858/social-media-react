# Feuille — Social App

A minimal, journal-style social app built with React + React Router. All data is mocked
in-memory (no backend) — everything resets on page refresh.

## Features

- Sign up / Log in (mock auth, session held in React context)
- Home feed with all posts, newest first — plus a "People to follow" sidebar
- Post images, likes, shares, and a save/bookmark toggle
- Post details page with full comment thread
- Create, edit, delete posts (owner-only), with optional image upload
- Create, edit, delete comments (owner-only)
- Follow / unfollow other users, with live follower & following counts
- Notifications (likes, comments, follows) with All/Unread tabs and mark-all-read
- Profile page: cover photo, avatar upload, followers/following/posts/saved stats, and a saved-posts tab
- Light / dark mode toggle
- Change password (account settings)

## Try it

Demo accounts (password for all: `123456`):

- layla@example.com
- omar@example.com
- nour@example.com

Or sign up a new account — it's added to the in-memory user list for the session.

## Run locally

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

## Stack

- React 18 + Vite
- React Router v6
- Plain CSS (design tokens in `src/index.css`), no UI framework
- No backend — data lives in `AuthContext` and `PostsContext`, seeded from `src/data/`
