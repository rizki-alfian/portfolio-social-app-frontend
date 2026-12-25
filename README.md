# Social App — Frontend

> 🇬🇧 English · [🇮🇩 Bahasa Indonesia](./README-id.md)

React (Vite) SPA for **social-app**, a real-time social network. The API and Socket.io server live in their own repo: [portfolio-social-app-backend](https://github.com/rizki-alfian/portfolio-social-app-backend).

| | |
|---|---|
| Framework | React 18 + Vite |
| Styling | TailwindCSS |
| Routing | react-router-dom v6 (nested routes: `ProtectedRoute` → `Layout` → page) |
| API client | axios (`lib/api.ts`) |
| Real-time | socket.io-client (`lib/socket.ts`) |
| Auth | JWT in `localStorage['token']` (current user cached in `localStorage['user']`), plus Google OAuth (full-page redirect to the backend) |
| Branding | `src/assets/` — see [its README](./src/assets/README.md) |

## Quick start

Start the [backend](https://github.com/rizki-alfian/portfolio-social-app-backend/blob/main/RUNNING-local.md) on port 4001 first, then:

```bash
cp .env.example .env
npm install
npm run dev                # http://localhost:5173
```

## Documentation

- 💻 [Running locally](./RUNNING-local.md)
- 📄 [PRD](./PRD.md)
- 🚀 [Deployment](./DEPLOYMENT.md) — Vercel
- ✅ [Manual testing checklist](./MANUAL-TESTING.md)

## Pages

| Route | Notes |
|-------|-------|
| `/login` | Email+password login / register, plus "Continue with Google" (redirects to the backend; inert until Google OAuth is configured there) |
| `/auth/callback` | Lands here after the Google redirect with `?code=`; trades it for a session and forwards to `/` |
| `/` | Feed — create post (+ optional image), like, delete (own posts), comment counts |
| `/profile/:username` | Bio, follower/following counts (clickable → modal list), their posts (same card as Feed), follow/unfollow, bio edit + avatar upload + "Share Profile" (own profile), "Message" button |
| `/messages` | Conversation list |
| `/messages/:id` | Conversation thread — send/receive live via socket, typing indicator |
| `/notifications` | List, mark read / mark all read |

All routes except `/login` and `/auth/callback` are nested under `ProtectedRoute` (redirects to `/login` if no token) and `Layout` (shared nav header, live notification badge, and the user search box).

## Project layout

```
.
└── src/
    ├── assets/           # logo/brand assets — see its own README
    ├── pages/            # Login, AuthCallback, Feed, Profile, Messages, Notifications
    ├── components/       # Layout (nav shell), ProtectedRoute, UserSearch,
    │                     # PostCard (shared by Feed + Profile), FollowListModal
    └── lib/               # api (axios client + types), socket (socket.io-client),
                            # time (relative-time + notification-grouping helpers)
```

UI follows the design in the project's Figma file (brand color, type scale, icon set via
`lucide-react`) adapted to a top-nav web layout rather than the mobile bottom-tab-bar in the
mockups.

## Environment variables

```
VITE_API_URL=http://localhost:4001
```

## Next steps

- [ ] Work through [`MANUAL-TESTING.md`](./MANUAL-TESTING.md)
- [ ] Edit-post UI and a post-detail page
- [ ] Deployment to Vercel
