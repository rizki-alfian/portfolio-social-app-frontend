# Social App Frontend — Dokumen Persyaratan Produk

> [🇬🇧 English](./PRD.md) · 🇮🇩 Bahasa Indonesia
>
> Tujuan dan fitur berlaku untuk seluruh produk. Bagian teknisnya khusus frontend; bagian backend ada di [PRD backend](https://github.com/rizki-alfian/portfolio-social-app-backend/blob/main/PRD-id.md).

## Gambaran Umum

Platform jejaring sosial real-time di mana pengguna dapat berbagi postingan, mengikuti satu sama lain, berinteraksi dengan konten melalui like dan komentar, serta berkomunikasi melalui pesan langsung — didukung oleh sistem notifikasi berbasis event.

---

## Permasalahan

Orang-orang membutuhkan platform untuk terhubung dengan orang lain, berbagi pikiran dan foto, serta bercakap-cakap secara real-time. Proyek ini dibangun untuk mendemonstrasikan:

- **Arsitektur dual-database**: PostgreSQL untuk data relasional (pengguna, postingan, follows) dan MongoDB untuk data dokumen yang fleksibel dan bervolume tinggi (pesan, notifikasi)
- **Desain berbasis event**: RabbitMQ untuk pengiriman notifikasi yang terpisah (decoupled)
- **Komunikasi real-time**: Socket.io untuk chat langsung dan notifikasi instan
- **React SPA modern**: React berbasis Vite (dibedakan dari Next.js yang digunakan di proyek lain)

---

## Tujuan

- Mengaktifkan pembuatan konten dan interaksi sosial (postingan, like, komentar)
- Membangun feed yang dipersonalisasi berdasarkan pengguna yang diikuti
- Menyediakan pesan langsung real-time antar pengguna
- Mengirimkan notifikasi instan melalui arsitektur berbasis event
- Menampilkan keputusan desain multi-database dalam satu backend

---

## Target Pengguna

| Tipe Pengguna | Deskripsi |
|---------------|-----------|
| Pembuat Konten | Pengguna yang secara rutin memposting konten teks dan foto |
| Penjelajah Sosial | Pengguna yang mengikuti orang lain dan berinteraksi dengan konten mereka |
| Komunikator Aktif | Pengguna yang mengandalkan pesan langsung untuk percakapan real-time |

---

## Fitur

### MVP (Wajib Ada)

- [ ] Autentikasi pengguna — daftar, masuk, keluar (JWT + Google OAuth)
- [ ] Profil pengguna — avatar, bio, jumlah pengikut / yang diikuti
- [ ] Buat, edit, dan hapus postingan (teks + gambar opsional)
- [ ] Ikuti dan berhenti mengikuti pengguna
- [ ] Feed yang dipersonalisasi — postingan paginasi dari pengguna yang diikuti
- [ ] Like dan komentar pada postingan
- [ ] Pesan langsung real-time (Socket.io)
- [ ] Notifikasi real-time — pengikut baru, like, komentar, pesan (RabbitMQ + Socket.io)
- [ ] Unggah gambar untuk postingan dan avatar (AWS S3)

### Fitur Tambahan (Opsional)

- [ ] Fitur Story / Status (kedaluwarsa otomatis setelah 24 jam)
- [ ] Bookmark postingan
- [ ] Halaman eksplorasi / temukan (postingan trending, saran pengguna)
- [ ] Pencarian pengguna berdasarkan nama pengguna atau nama
- [ ] Tanda terima baca pada pesan

---

## Tech Stack

| Lapisan | Teknologi | Alasan |
|---------|-----------|--------|
| Frontend | React + Vite, TypeScript, TailwindCSS | SPA untuk UX real-time; membedakan dari Next.js di proyek lain |
| Klien Real-time | Socket.io client | Berpasangan dengan server Socket.io untuk event langsung |
| Real-time | Socket.io | Event real-time dua arah (chat, notifikasi) |

---

## API dan event real-time

Frontend hanya berkomunikasi dengan backend, tidak pernah langsung ke database.

- [Endpoint API](https://github.com/rizki-alfian/portfolio-social-app-backend/blob/main/README-id.md#api-surface)
- [Event socket](https://github.com/rizki-alfian/portfolio-social-app-backend/blob/main/README-id.md#event-socket-realtime)
- [Skema database dan alur notifikasi](https://github.com/rizki-alfian/portfolio-social-app-backend/blob/main/PRD-id.md)

---

## Deployment

| Layanan | Platform | Biaya |
|---------|---------|-------|
| Frontend | Vercel | Gratis |

---

## Target Performa

| Metrik | Target |
|--------|--------|
| Waktu muat feed | < 1 detik |
| Latensi pengiriman pesan (Socket.io) | < 100ms |
| Latensi pengiriman notifikasi | < 500ms |
| Unggah gambar ke S3 | < 3 detik |
