# Deployment — Frontend

> [🇬🇧 English](./DEPLOYMENT.md) · 🇮🇩 Bahasa Indonesia

Frontend di-deploy ke [Vercel](https://vercel.com). Backend punya [panduan sendiri](https://github.com/rizki-alfian/portfolio-social-app-backend/blob/main/DEPLOYMENT-id.md).

## Pertama kali

1. Import repo GitHub ini di Vercel. Root directory biarkan default; build Vite terdeteksi otomatis.
2. Isi environment variable:

   ```
   VITE_API_URL=https://<domain-backend>
   ```

3. Deploy.
4. Di backend, set `CORS_ORIGIN` ke domain Vercel ini.

`VITE_API_URL` dibaca saat build, jadi deploy ulang setelah mengubahnya. Backend harus HTTPS, karena browser memblokir panggilan HTTP dari halaman HTTPS.

`vercel.json` mengarahkan semua route ke `index.html`, supaya `/messages` dan `/auth/callback` tidak 404 saat dibuka langsung.

## Deployment berkelanjutan

Push ke `main` memicu build di GitHub Actions dan deploy di Vercel. Kalau API ikut berubah, deploy backend dulu dan pastikan frontend versi lama masih jalan.

`CORS_ORIGIN` hanya menerima satu origin, jadi preview deployment Vercel tidak bisa memanggil API produksi.

## Rollback

Pilih deployment sebelumnya di dashboard Vercel, lalu promote ke produksi.
