# Social App — Frontend

> [🇬🇧 English](./README.md) · 🇮🇩 Bahasa Indonesia

SPA React (Vite) untuk **social-app**, jejaring sosial real-time. API dan server Socket.io ada di repo terpisah: [portfolio-social-app-backend](https://github.com/rizki-alfian/portfolio-social-app-backend).

| | |
|---|---|
| Framework | React 18 + Vite |
| Styling | TailwindCSS |
| Routing | react-router-dom v6 (nested route: `ProtectedRoute` → `Layout` → halaman) |
| API client | axios (`lib/api.ts`) |
| Real-time | socket.io-client (`lib/socket.ts`) |
| Auth | JWT di `localStorage['token']` (user saat ini di-cache di `localStorage['user']`), plus Google OAuth (full-page redirect ke backend) |
| Branding | `src/assets/` — lihat [README-nya](./src/assets/README.md) |

## Quick start

Jalankan dulu [backend](https://github.com/rizki-alfian/portfolio-social-app-backend/blob/main/RUNNING-local-id.md) di port 4001, lalu:

```bash
cp .env.example .env
npm install
npm run dev                # http://localhost:5173
```

## Dokumentasi

- 💻 [Menjalankan secara lokal](./RUNNING-local-id.md)
- 📄 [PRD](./PRD-id.md)
- 🚀 [Deployment](./DEPLOYMENT-id.md) — Vercel
- ✅ [Checklist testing manual](./MANUAL-TESTING.md)

## Halaman

| Route | Catatan |
|-------|---------|
| `/login` | Login/register email+password, plus "Continue with Google" (redirect ke backend; mati sampai Google OAuth dikonfigurasi di sana) |
| `/auth/callback` | Halaman transisi setelah redirect Google dengan `?code=`; tukar kode dengan sesi login lalu lanjut ke `/` |
| `/` | Feed — buat post (+ gambar opsional), like, hapus (post sendiri), jumlah komentar |
| `/profile/:username` | Bio, jumlah follower/following (bisa diklik → modal daftar), post milik user (card sama seperti Feed), follow/unfollow, edit bio + upload avatar + "Share Profile" (profil sendiri), tombol "Message" |
| `/messages` | Daftar percakapan |
| `/messages/:id` | Thread percakapan — kirim/terima live lewat socket, indikator typing |
| `/notifications` | Daftar, mark read / mark all read |

Semua route kecuali `/login` dan `/auth/callback` bersarang di bawah `ProtectedRoute` (redirect ke `/login` kalau tidak ada token) dan `Layout` (header navigasi bersama, badge notifikasi live, dan kotak pencarian user).

## Struktur proyek

```
.
└── src/
    ├── assets/           # logo/aset brand — lihat README-nya sendiri
    ├── pages/            # Login, AuthCallback, Feed, Profile, Messages, Notifications
    ├── components/       # Layout (shell navigasi), ProtectedRoute, UserSearch,
    │                     # PostCard (dipakai bareng Feed + Profile), FollowListModal
    └── lib/               # api (client axios + tipe), socket (socket.io-client),
                            # time (helper relative-time + pengelompokan notifikasi)
```

UI mengikuti desain di file Figma proyek ini (warna brand, skala tipografi, icon set lewat
`lucide-react`) yang diadaptasi ke layout top-nav untuk web, bukan bottom-tab-bar mobile seperti
di mockup-nya.

## Environment variable

```
VITE_API_URL=http://localhost:4001
```

## Langkah berikutnya

- [ ] Kerjakan [`MANUAL-TESTING.md`](./MANUAL-TESTING.md)
- [ ] UI edit post dan halaman detail post
- [ ] Deployment ke Vercel
