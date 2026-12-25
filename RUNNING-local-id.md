# Menjalankan Secara Lokal — Frontend

> [🇬🇧 English](./RUNNING-local.md) · 🇮🇩 Bahasa Indonesia

## Prasyarat

- Node.js 22+
- [Backend](https://github.com/rizki-alfian/portfolio-social-app-backend/blob/main/RUNNING-local-id.md) sudah jalan di http://localhost:4001

Frontend tidak butuh Docker, baik di lokal maupun di produksi (Vercel).

## Menjalankan

```bash
cp .env.example .env     # lewati kalau .env sudah ada
npm install
npm run dev
```

Buka http://localhost:5173, lalu login sebagai `alice@example.com` atau `bob@example.com` dengan nilai `SEED_PASSWORD` di `.env` backend.

Untuk mencoba chat, login sebagai `alice` di browser biasa dan `bob` di jendela incognito.

Tekan `Ctrl+C` untuk menghentikan.

## Masalah umum

| Gejala | Solusi |
|--------|--------|
| Port 5173 sudah dipakai | Hentikan proses yang memakainya. Port sengaja dikunci, karena backend hanya menerima `http://localhost:5173` |
| Error CORS di browser | Buka lewat `http://localhost:5173`, sama persis dengan `CORS_ORIGIN` di backend |
| Login gagal dengan network error | Backend belum jalan. Cek http://localhost:4001/health |
