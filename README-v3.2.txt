DENI MUSIC 3.2 — MULTI-SOURCE BETA
==================================
Update dari 3.1 Smart AutoPlay; repo dan domain lama tetap. Tidak perlu native,
Discord, Apple Developer, Railway baru atau GitHub Actions.

1. Backup koleksi melalui Settings > Ekspor koleksi JSON. Ekstrak ZIP. GitHub >
   denimusic-lavalink-lab > Code > Add file > Upload files. Upload isi root
   (public, api, railway, package.json, vercel.json dll), bukan folder induk.
   Commit main. Vercel akan deploy otomatis. Pastikan Production Ready.
2. Variabel Vercel lama tetap: LAVALINK_URL, LAVALINK_PASSWORD, AUDIO_BASE_URL,
   YOUTUBE_API_KEY. Ganti password yang pernah terlihat di screenshot dan
   samakan Railway dan Vercel. Tidak perlu mengubah Railway untuk fitur dasar.
3. Tambahkan sumber audio Jamendo: daftar aplikasi nonkomersial di
   https://developer.jamendo.com/ sesuai ketentuan API, ambil client ID,
   Vercel > Environment Variables > JAMENDO_CLIENT_ID (Production), Redeploy.
   Tidak ada client ID demo atau kredensial bawaan. Jika tidak diatur, Audius
   tetap bekerja. Jamendo memerlukan koneksi dan API quota. Track ditampilkan
   hanya bila ada URL HTTPS, halaman sumber, dan lisensi Creative Commons.
   Tidak mengunduh/mengunggah ulang audio. Tombol sumber dan lisensi di player.
4. Spotify / Apple Music: opsional, baca railway/lavasrc-optional.txt. Plugin
   dan kredensial tidak disertakan. Jangan memasang plugin untuk berharap
   semua lagu YouTube akan bisa diputar. Hanya metadata yang diterima.
5. Buka https://denimusic-lavalink-lab.vercel.app, Ctrl+F5 di PC, tutup/buka PWA
   pada iPhone, pastikan tulisan 3.2 MULTI-SOURCE. Jika belum, tes Safari tab
   private; jangan hapus data situs tanpa backup.

CARA PAKAI
- Audius: link lagu/playlist; Jamendo: link www.jamendo.com/track/ID/slug,
  /playlist/ID/slug, /album/ID/slug (setelah client ID diatur).
- YouTube/YouTube Music: metadata resmi, maksimal 50 judul pertama; mencari
  judul + artis + durasi di Audius dan Jamendo (jika aktif). Pilih kecocokan
  unik pada masing-masing sumber, Audius prioritas; hasil bukan jaminan ISRC.
- Spotify/Apple Music: metadata hanya jika LavaSrc diaktifkan dan API memberi
  akses. Tidak membuka track premium, private atau gated. Tidak ada OAuth.
- Direct HTTPS audio: beberapa link satu per baris, maks 100. Pemutar browser
  dapat memutar format yang didukung iOS dan server sumber. Tidak melakukan
  server-side fetch ke URL arbitrer untuk direct input. Lavalink mode load
  hanya folder AUDIO_BASE_URL yang diizinkan. Tidak ada gateway Discord.
- Tekan Import & Play. Tunggu hasil pencocokan lengkap, lalu aplikasi mencoba
  mulai lagu pertama yang cocok dan antrean otomatis. Safari dapat meminta
  Play sekali. Lagu yang tidak ditemukan ditampilkan terpisah, error audio
  dilewati. Search juga mencari Audius dan Jamendo jika client ID aktif.
- Demo: tekan Tes background, Putar semua, kunci layar. Tes auto-next serta
  kontrol Lock Screen/Dynamic Island. Cek server dan Demo Lavalink untuk
  metadata Railway. iOS menentukan perilaku saat background; tidak menjamin
  transisi atau pemutaran setelah force close.

BATASAN: bukan streaming seluruh katalog YouTube/Spotify/Apple Music. Lagu
populer mungkin tidak ditemukan pada Audius/Jamendo. Tidak ada penghilangan
iklan, bypass DRM, ekstraksi YouTube, atau jaminan bebas iklan sumber pihak
ketiga. Aplikasi tidak memasang iklan sendiri. Tidak ada autentikasi atau
rate limit terdistribusi; untuk tes pribadi, bukan peluncuran publik. Review
hak penggunaan API, kuota dan biaya sebelum publikasi/monetisasi. Railway
opsional untuk audio Audius/Jamendo; tidak perlu upgrade untuk menambah katalog.

TESTS: node --check dan npm test (mock); belum deploy atau diuji live pada
Railway, Jamendo, LavaSrc, Vercel maupun iPhone. Panduan sebelumnya tersedia
untuk setup dasar; README ini menggantikan instruksi import lama.
