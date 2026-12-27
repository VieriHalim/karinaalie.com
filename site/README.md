# Karina Alie Chinese Food

Situs restoran dalam bahasa Indonesia dan Inggris. Halaman utama ada di `/`, katalog di `/menu` dan ruang pengelola di `/admin`. Contoh tautan langsung ke kategori tersedia di `/menu?kategori=shrimp`.

## Pengembangan lokal

Gunakan Node.js 22.13 atau lebih baru di Linux dengan npm, flock, curl dan GNU timeout. Di salinan GitHub, masuk ke direktori `site` terlebih dahulu.

```sh
npm run install:ci
npm test
```

Perintah tes membuat build produksi dan menguji halaman serta API dengan data sementara di memori. Untuk **database lokal baru** yang masih kosong, siapkan skemanya satu kali setelah build.

```sh
node node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0000_calm_millenium_guard.sql
node node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0001_karina_printed_menu.sql
npm run dev
```

## Data dan aset

- Aplikasi menggunakan Vinext, React dan Cloudflare Workers. Binding D1 `DB` menyimpan kategori serta hidangan. Binding R2 `BUCKET` menyimpan unggahan.
- Simpan `ADMIN_USERNAME`, `ADMIN_PASSWORD` dan `ADMIN_SESSION_SECRET` sebagai rahasia server. Untuk pengujian lokal gunakan nilai tersendiri dalam berkas `.env` yang diabaikan Git.
- Impor menu cetak dalam `lib/menu-data.ts` berjalan sekali melalui transaksi di `lib/menu-store.ts`. Pencatatan di `menu_releases` memastikan perubahan harga dan penghapusan dari dashboard tetap tersimpan. Contoh lama yang belum disunting diarsipkan. Data terkini berasal dari `/api/menu`. Gambar yang diunggah pengelola diutamakan. Sebagian gambar ilustrasi hidangan dan proses memasak dibuat dengan bantuan AI.
- Aset antarmuka disajikan dari `public/`. Lisensi font tersedia di `public/fonts/`.
- Salinan GitHub tidak memuat kredensial atau isi database produksi. Identitas hosting hanya ada dalam proyek yang dikelola di platform penerbitan.
