# Web Roti Maros Karaengta

Web statis: menu, harga, cabang, dan pesanan yang dikirim lewat WhatsApp. Tidak perlu install apa pun.

## Mengubah harga, menu, cabang, atau nomor WhatsApp

1. Buka file `data.js` di GitHub.
2. Klik ikon pensil di kanan atas.
3. Ubah isinya. Harga ditulis angka saja, misalnya `15000`.
4. Klik **Commit changes**.

Foto produk ada di `assets/menu/`. Untuk mengganti foto, upload gambar baru ke folder itu, lalu tulis nama filenya di `foto` pada `data.js`.

Kalau harga berubah, perbarui juga `hargaPer` di bagian atas file itu.

## Isi folder

| File | Isi |
| --- | --- |
| `data.js` | Menu, harga, cabang, nomor WhatsApp |
| `index.html` | Teks dan susunan halaman |
| `style.css` | Warna, font, tata letak |
| `script.js` | Cara kerja pesanan |
| `assets/` | Logo, foto, dan ilustrasi dari Brand Guideline 2026 |
| `assets/hero.mp4`, `hero-lotong.mp4`, `hero-durian.mp4` | Video halaman depan yang bergantian |
| `assets/ori.mp4` | Video roti ori di bagian cerita |
| `assets/kukus-pandan.mp4` | Video lengkap dengan suara |
| `assets/keluarga/` | Potret tiga generasi |
| `assets/award/` | Foto penghargaan 2024 sampai 2026 |
| `assets/tuang/` | 63 gambar adegan kaya dituang, bergerak mengikuti scroll |

## Font judul

Brand guideline memakai Bremen, font berlisensi yang tidak disertakan di sini. Judul sementara memakai Philosopher Bold, font isi resmi. Kalau punya lisensi web Bremen, taruh filenya di `fonts/` dan tambahkan `@font-face` bernama `Bremen` di `style.css`. Judul akan berganti otomatis.
