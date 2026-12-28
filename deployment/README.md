# Karina Alie

Sumber rilis ada di `site/`. Folder ini dicadangkan dari situs yang sudah tayang. Jangan menyalin data produksi, cookie, token atau kredensial admin ke repositori. File konfigurasi hosting di luar `site/` dipertahankan setiap kali rilis dicadangkan.

## Build

Jalankan dari akar repositori dengan Node.js 24 dan npm.

```sh
(cd site && npm ci --include=dev --no-audit --no-fund)
node deployment/build.mjs
node --test deployment/verify.test.mjs
```

Hasil build ada di `deployment/out/`. Halaman `/`, `/menu`, dan `/admin` memakai foto, font dan skrip lokal. Perintah `cd site && npm test` menguji aplikasi asal dengan basis data sementara.

## Data restoran

Pertahankan situs asal selama API masih menggunakannya. Katalog, autentikasi admin, dan unggahan tetap dilayani oleh API Karina Alie yang sama. Harga tidak disalin ke HTML. Pada alamat baru, admin harus masuk kembali. Mengubah menu di dashboard tidak memerlukan build ulang dan tidak menghasilkan cadangan database di GitHub.

## Netlify

Impor repositori `VieriHalim/karinaalie.com` melalui GitHub dengan branch produksi `main`. Gunakan berkas `netlify.toml` di akar repositori. Direktori dasar adalah `deployment` dan direktori publikasi adalah `out` di dalamnya. Konfigurasi ini memantau perubahan pada `site/`, `deployment/`, serta `netlify.toml` dan memasang dependensi dari lockfile milik situs.

File `_redirects` meneruskan permintaan menu, unggahan, dan sesi ke alamat HTTPS situs asal. Pertahankan aturan ini selama memakai penyimpanan yang sama. Jangan menambahkan aturan global yang mengirim semua rute ke beranda.

Saat build, `build.mjs` mengisi kebijakan keamanan konten di `_headers`. Peramban hanya menjalankan JavaScript dari direktori `/assets/` milik rilis ini dan skrip awal tema serta bahasa yang cocok dengan hash SHA-256. Widget tambahan dari layanan hosting tidak akan tampil. Jika alamat utama berubah, jalankan build baru agar alamat tersebut masuk dalam daftar sumber yang diizinkan. Periksa juga alamat alias sebelum mengaktifkannya.

## Verifikasi setelah deploy

- Buka beranda dan `/menu?kategori=shrimp` langsung. Coba pencarian, harga, foto, tombol kembali, bahasa, tema, GoFood, dan Grab.
- Pastikan `/api/menu` menyajikan data terbaru. Di peramban tanpa sesi, `/api/admin/session` harus mengembalikan `authenticated: false` dan `/api/admin/menu` harus menolak akses.
- Periksa login dan logout dengan akun yang berwenang. Gunakan data uji terpisah untuk menguji perubahan dan unggahan.
- Jika ada kendala pada versi baru, kembalikan deployment sebelumnya melalui dashboard tanpa mengubah data menu.
