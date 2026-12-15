DENI MUSIC 3.0 — HYBRID STREAMING EDITION (BETA)
=================================================
Basis asli DeniMusic-v2-Netlify.zip. Tidak memerlukan Apple Developer, Mac,
USB, npm atau PowerShell untuk jalur PWA. Versi stabil tidak diubah otomatis.

CARA PALING MUDAH (NETLIFY DROP, tanpa backend baru)
1. Ekspor koleksi JSON dari Settings Deni Music lama.
2. Ekstrak ZIP ini. Buka folder hasil ekstrak: ada public/ dan netlify/.
3. Buka https://app.netlify.com/drop di PC, masuk akun Netlify, lalu drag
   folder public (bukan ZIP dan bukan folder induk). Untuk tes, buat site baru.
4. Buka URL HTTPS baru di Safari iPhone, Share > Add to Home Screen.
5. Koleksi terpisah antar-domain. Import backup dari Settings jika diperlukan.
   Setelah teruji, deploy public/ ke site lama dari dashboard Deploys untuk
   mempertahankan origin. Jangan hapus app lama atau data browser sebelum backup.
6. Jika cache lama terlihat, tutup dan buka ulang aplikasi, refresh. Versi baru
   tertera di Home dan Settings. Rollback dengan publish deploy lama.

MODE HYBRID DENGAN BACKEND (NETLIFY + GITHUB, tanpa terminal)
1. Buat repo GitHub baru. Upload isi folder hasil ekstrak, termasuk public/,
   netlify/functions/catalog.mjs, dan netlify.toml, dengan struktur yang sama.
2. Netlify > Add new project > Import existing project > GitHub > pilih repo.
   Publish directory public, functions netlify/functions. Tidak ada build command.
3. Deploy. Backend katalog di /.netlify/functions/catalog. Jika tidak tersedia,
   app mencoba Audius langsung. Backend tidak menyalin atau meneruskan byte audio.
   Ini serverless, bukan Lavalink atau server audio yang selalu menyala.
   Netlify/Audius dapat menerapkan kuota dan biaya sesuai paket; tidak dijamin gratis
   untuk trafik publik besar. Jangan menganggap beta sebagai layanan publik siap pakai.

LINK PLAYER
- Tempel link track Audius (audius.co/artist/track) atau playlist Audius publik
  (audius.co/artist/playlist/name), lalu Import link.
- Tekan Putar semua, Antrean, atau Simpan playlist. Tidak autoplay setelah import
  karena Safari memerlukan gesture pengguna. Sumber berpindah ke satu elemen audio.
- Link audio HTTPS langsung: MP3, M4A, AAC, WAV, OGG, FLAC, OPUS, M3U8 (HLS
  sesuai browser). Untuk beberapa lagu tempel satu link per baris, maksimum 100.
  Gunakan hanya audio yang boleh kamu stream. Link kedaluwarsa tidak diperbarui.
  URL audio tersimpan di koleksi bila disimpan/favorit/diputar; jangan masukkan URL
  dengan token privat jika akan mengekspor atau berbagi backup.
- YouTube/Spotify tidak didukung untuk streaming atau import pada beta ini.
  Tidak ada ekstraksi audio, bypass iklan, akses track gated atau unduhan lagu.
- Tidak menambah iklan sendiri. Katalog dan hak akses bergantung pada sumber.

TES IPHONE
1. Home > Tes background > Putar semua. Dengarkan demo orisinal selama 42 detik.
2. Kunci layar sebelum lagu pertama selesai; cek audio langsung, lalu pergantian
   ke demo kedua, kontrol Lock Screen dan Dynamic Island. Uji ulang dari Home Screen.
3. Uji playlist Audius publik dan audio sendiri. Tekan Play lagi jika iOS menolak
   autoplay. Jangan force close aplikasi. Background dan auto-next tidak dijamin
   oleh PWA ketika iOS menangguhkan proses, dan belum diuji di iPhone nyata.
4. Uji riwayat, favorit, lirik, shuffle/repeat, sleep timer, ekspor/import backup.
   Fitur v2 dipertahankan; keterbatasan v2 terkait shuffle/timer tetap berlaku.

API: https://docs.audius.co/api/ ; https://docs.netlify.com/build/functions/get-started/
