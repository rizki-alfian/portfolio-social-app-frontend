# Running Locally — Frontend

> 🇬🇧 English · [🇮🇩 Bahasa Indonesia](./RUNNING-local-id.md)

## Prerequisites

- Node.js 22+
- The [backend](https://github.com/rizki-alfian/portfolio-social-app-backend/blob/main/RUNNING-local.md) running at http://localhost:4001

The frontend doesn't need Docker, either locally or in production (Vercel).

## Running

```bash
cp .env.example .env     # skip if .env already exists
npm install
npm run dev
```

Open http://localhost:5173 and log in as `alice@example.com` or `bob@example.com` with the `SEED_PASSWORD` from the backend's `.env`.

To try chat, log in as `alice` in a normal window and `bob` in an incognito window.

Press `Ctrl+C` to stop.

## Common problems

| Symptom | Fix |
|---------|-----|
| Port 5173 is already in use | Stop the process using it. The port is locked on purpose, because the backend only accepts `http://localhost:5173` |
| CORS error in the browser | Open the app at `http://localhost:5173`, exactly matching the backend's `CORS_ORIGIN` |
| Login fails with a network error | The backend isn't running. Check http://localhost:4001/health |
