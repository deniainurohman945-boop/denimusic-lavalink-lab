DENI MUSIC 3.0 — LAVALINK LAB (VERCEL + RAILWAY)
================================================
Beta eksperimen berdasarkan v3.0 Hybrid, turunan v2.0. PWA tetap, tanpa
Apple Developer, USB, Mac atau terminal. Tidak perlu bot Discord.
Penting: Lavalink v4 digunakan untuk LOADTRACKS (metadata), bukan audio relay.
Audio berizin dikirim langsung dari sumber HTTPS ke HTMLAudio di iPhone.
Tidak ada gateway streaming Discord, transcode, atau stream YouTube audio-only.

A. RAILWAY (gunakan dashboard, tanpa upload Dockerfile)
1. Buka https://railway.com/ dan login. New Project > Deploy Docker Image.
   Bila opsi tidak muncul, Empty Project > New Service > Docker Image.
2. Image: ghcr.io/lavalink-devs/lavalink:4-alpine
3. Variables > Raw Editor. Salin isi railway/variables.example.txt.
   WAJIB ganti password GANTI_... dengan password acak unik >=32 karakter
   (pakai password manager). Jangan simpan password di repo atau kirim ke chat.
   Deploy perubahan. Konfigurasi mengaktifkan HTTP source untuk audio sendiri,
   menonaktifkan sumber lain. Jangan gunakan node publik/shared tanpa kontrol.
4. Settings > Networking > Public Networking > Generate Domain. Target port 2333.
   Salin domain lengkap HTTPS. Tidak perlu menambah :2333 di URL publik.
5. Deployments > Logs. Cari startup berhasil dan cek tidak ada OOM/restart loop.
   Railway Free membatasi RAM; Trial/Hobby mungkin diperlukan. Atur batas biaya
   jika tersedia. Jangan berlangganan sebelum memahami biaya. Jika OOM, cek
   metrik dan naikkan limit RAM sebelum menaikkan heap. Dockerfile alternatif
   tersedia di railway/ bila ingin deploy dari repo, root directory /railway;
   jangan sekaligus membuat dua service. Variabel password tetap wajib.

B. GITHUB + VERCEL (website baru untuk tes, jangan ubah site stabil)
1. Buat repo GitHub baru, mis. denimusic-lavalink-lab, private jika memungkinkan.
2. Ekstrak ZIP lalu upload ISI folder ke root repo (public/, api/, railway/,
   tests/, package.json, vercel.json). Commit ke main. Jangan upload .env/password.
3. https://vercel.com/new > Import repo. Framework Other, root ./.
   Biarkan konfigurasi dari vercel.json mengatur output public dan build.
   Node 22.x. Deploy awal (cek server akan gagal sampai env diisi).
4. Project > Settings > Environment Variables. Tambah untuk Production:
   LAVALINK_URL = https://DOMAIN-RAILWAY-KAMU.up.railway.app
   LAVALINK_PASSWORD = password acak yang sama persis dari Railway
   AUDIO_BASE_URL = https://DOMAIN-VERCEL-KAMU.vercel.app/demo/
   Opsional YOUTUBE_API_KEY = API key YouTube Data API v3 lama (server-side).
   Domain Vercel harus URL stabil yang dapat diakses Railway tanpa login.
   Slash di akhir AUDIO_BASE_URL wajib. Hanya folder audio milikmu yang
   tidak mengalihkan request ke host lain; jangan gunakan domain pihak ketiga,
   redirect, URL bertoken, atau folder dengan input/upload dari orang lain.
5. Deployments > deployment terakhir > Redeploy agar env baru aktif.
6. Buka URL website. Home > Cek server. Jika sukses: Railway terhubung + versi.
   Home > Demo Lavalink. Dua audio demo asli diproses melalui /v4/loadtracks.
   Tekan Putar semua. Audio mengalir langsung dari Vercel, bukan dari Lavalink.
   Jika metadata gagal tetapi Cek server sukses, periksa AUDIO_BASE_URL, akses
   publik file /demo/demo-a.mp3, konfigurasi HTTP source, dan log Railway.

C. INPUT LINK
- Import link: Audius track/playlist, atau daftar MP3/M4A/dll berizin (max 100).
- Resolve via Lavalink: 1–10 URL audio dalam AUDIO_BASE_URL. Tiap track divalidasi
  di server dan dikembalikan sebagai metadata. Audio tetap URL asli. Playlist
  sendiri bisa dibuat dari daftar URL, lalu Simpan playlist.
- YouTube/YouTube Music playlist publik/unlisted: paste link dengan list=,
  Import link. YOUTUBE_API_KEY diperlukan. Menampilkan maksimum 50 judul,
  tombol Cari Audius (pilih lagu sendiri) dan buka YouTube resmi.
  Tidak ada auto-match atau pemutaran audio dari YouTube. Tidak mendukung Spotify.
- Audius memakai API katalog Vercel dengan fallback langsung seperti v3 Hybrid.
- Favorit, riwayat, playlist lokal, lirik, repeat, shuffle, sleep timer, backup
  JSON, dan demo background lama dipertahankan. Data tidak lintas domain otomatis.
- iPhone: Safari > Share > Add to Home Screen. Cek Dynamic Island dan Lock Screen,
  background dan auto-next. Jangan force close. iOS dapat menangguhkan PWA.

D. BIAYA DAN KEAMANAN
Railway Free/Trial/Hobby berbeda; Hobby $5/bulan termasuk $5 resource usage,
kelebihan ditagih. Verifikasi paket & spending limit saat mendaftar. Node
Lavalink tidak diperlukan untuk pemutaran Audius biasa; hapus service jika
hanya ingin pakai PWA langsung tanpa biaya server persisten.
API Lavalink hanya menerima link HTTPS dalam folder milik sendiri, tetapi
belum ada autentikasi pengguna atau rate limit terdistribusi. Untuk uji pribadi
saja, jangan promosi publik. Password tidak ada di browser. Node Railway memiliki
endpoint publik ber-password; rotasi password bila bocor. Jika ingin akses publik,
perlukan autentikasi/rate limit, audit SSRF, pengaturan biaya dan hak konten.

E. STATUS PENGUJIAN
- Node syntax check dan unit test dengan mock API: lulus (lihat TESTS.txt).
- Belum deploy ke akun Railway/Vercel; belum ada tes Docker/Java atau API live.
- Belum uji playback, Dynamic Island atau background pada iPhone fisik.
- README-hybrid.txt adalah referensi historis versi lama; ikuti README ini.

Dokumentasi resmi:
https://lavalink.dev/configuration/config/environment-variables
https://lavalink.dev/api/rest
https://docs.railway.com/networking/public-networking
https://docs.railway.com/pricing/plans
https://vercel.com/docs/environment-variables
https://developers.google.com/youtube/v3/docs/playlistItems/list
