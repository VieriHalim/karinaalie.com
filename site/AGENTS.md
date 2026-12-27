# Karina Alie

Pertahankan katalog dari database, unggahan pelanggan, dan pengaturan akses situs. Uji tampilan ponsel dan desktop, navigasi, tema, bahasa, dan alur kembali dari katalog setiap kali antarmuka berubah.

## Publikasi

- Jalankan build dan tes untuk versi rilis. Periksa hasilnya sebelum menayangkan pembaruan.
- Untuk rilis publik melalui ChatGPT, pakai alur penerbitan Karina Alie yang langsung memverifikasi dan mengirim salinan sumber setelah situs berhasil tayang. Jika publikasi sudah berhasil, lanjutkan pencadangan dari hasil publikasi tersebut tanpa menerbitkan versi kedua.
- Setiap kali pembaruan situs ini dipublikasikan, segera salin kode dan aset rilis yang sama ke folder `site/` pada branch `main` di `VieriHalim/karinaalie` jika GitHub tersambung. Pertahankan berkas lain dan riwayat di repositori tujuan. Periksa perubahan yang masuk sebelum memperbarui branch.
- Gunakan hanya berkas sumber yang dilacak. Hilangkan `project_id` dari salinan publik `.openai/hosting.json` dan simpan deklarasi binding. Kecualikan kredensial, variabel lingkungan lokal, data produksi, dan berkas uji sementara.
- Verifikasi commit dan tautannya. Bila akses GitHub tidak ada, selesaikan pembaruan situs dahulu dan laporkan bahwa salinan GitHub tertunda.
