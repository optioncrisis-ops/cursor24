# Studio Desain PHP

Prototipe aplikasi editor desain berbasis PHP yang terinspirasi dari Canva. Aplikasi ini berjalan tanpa framework dan menyimpan desain sebagai JSON lokal.

## Fitur

- Kanvas desain dengan ukuran dan warna latar yang bisa diubah.
- Tambah teks, persegi/rounded rectangle, lingkaran, dan gambar dari komputer.
- Drag, resize, rotasi, opasitas, warna, ukuran font, dan urutan layer.
- Template cepat untuk posting sosial dan promo produk.
- Simpan, muat, dan hapus desain melalui endpoint PHP.
- Ekspor desain sebagai file PNG dari browser.

## Menjalankan aplikasi

Pastikan PHP tersedia, lalu jalankan:

```bash
php -S 127.0.0.1:8000 -t public
```

Buka `http://127.0.0.1:8000` di browser.

## Struktur utama

- `public/index.php` - halaman editor.
- `public/assets/app.css` - styling antarmuka.
- `public/assets/app.js` - logika editor visual.
- `public/api/designs.php` - API simpan/muat/hapus desain.
- `data/designs/` - lokasi penyimpanan JSON desain lokal.
