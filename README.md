# Aplikasi Kwitansi Service Perbaikan Komputer & Printer (Backend + Vanilla JS)

Aplikasi manajemen kwitansi untuk layanan **perbaikan komputer & printer**, dibuat dengan **Node.js (tanpa dependency eksternal)** sebagai backend dan **HTML/CSS/Vanilla JavaScript** sebagai frontend.

## Fitur
- CRUD kwitansi: tambah, lihat, edit, hapus
- Penyimpanan data sederhana berbasis file JSON (`data/receipts.json`)
- Tampilan detail kwitansi (invoice) + fitur **Cetak / Simpan PDF** lewat dialog print browser
- Nominal otomatis dikonversi ke **terbilang (Rupiah)** pada kwitansi
- Field utama: No. kwitansi, sudah terima dari, banyaknya uang, untuk pembayaran, tanggal, tempat servis, jenis perbaikan, komputer/printer, gejala/masalah, catatan
- Logo kwitansi ditampilkan dari `public/logo_kwitansi.svg`

## Struktur
```text
computer-repair-kwitansi/
├── server.js              # Backend HTTP + REST API + static file server
├── data/
│   └── receipts.json      # Data kwitansi
├── public/
│   ├── index.html         # UI utama
│   ├── style.css          # Styling & layout cetak
│   ├── app.js             # Logika frontend (fetch API, render, cetak)
│   ├── logo_kwitansi.svg  # Logo
│   └── logo_kwitansi.emf # Sumber logo (hasil ekstrak)
└── README.md
```

## Cara Menjalankan
1. Pastikan **Node.js** sudah terpasang.
2. Masuk ke folder aplikasi lalu jalankan server:
   ```bash
   cd computer-repair-kwitansi
   node server.js
   ```
3. Buka browser ke: [http://localhost:3000](http://localhost:3000)

Secara default server berjalan di port `3000`. Bisa diubah dengan environment variable `PORT`.

## API
- `GET    /api/receipts`      → daftar semua kwitansi
- `POST   /api/receipts`      → buat kwitansi baru
- `GET    /api/receipts/:id`  → detail kwitansi
- `PUT    /api/receipts/:id`  → update kwitansi
- `DELETE /api/receipts/:id`  → hapus kwitansi

## Catatan
- Aplikasi ini tidak memakai framework/database eksternal agar mudah dijalankan.
- Untuk format cetak, gunakan tombol **Lihat/Cetak** lalu **Cetak / Simpan PDF** (browser print).
- Contoh data kuitansi untuk perbaikan komputer & printer sudah tersedia di `data/receipts.json`.
