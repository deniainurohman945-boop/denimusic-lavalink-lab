DENI MUSIC 3.3 — UNIVERSAL AUDIO GATEWAY (BETA)
================================================
Basis v3.2. Frontend Vercel, Lavalink yang sudah berjalan, satu service Node.js
baru. Node.js HTTP native (bukan Express) tanpa dependency npm. FFmpeg mengonversi
2 demo asli ke AAC/M4A dengan faststart pada build Docker; bukan ekstraktor atau
transcoder runtime. Node.js streaming file AAC lokal atau audio HTTPS yang
secara eksplisit didaftarkan admin. Direct URL lainnya, Audius dan Jamendo tetap
langsung melalui browser. YouTube Data API untuk metadata saja; Spotify/Apple
Music via LavaSrc opsional. Tidak ada ekstraksi audio YouTube, DRM bypass,
proxy rotasi, cookies akun, atau pemutaran Spotify/Apple Music langsung.

A. UPDATE GITHUB (WINDOWS, TANPA POWERSHELL)
1. Di Deni Music lama, Settings > Ekspor koleksi JSON (backup opsional).
2. Ekstrak ZIP; buka folder ekstrak. Upload semua isi ke repository Private
   denimusic-lavalink-lab > Add file > Upload files > Commit ke main.
   Pastikan folder gateway/, api/, public/ ada di root repo. Jangan hapus
   Vercel Environment Variables lama. GitHub Actions tidak diperlukan.
3. Vercel akan deploy frontend. Versi 3.3 dapat berjalan tanpa gateway baru;
   fitur Gateway baru akan memberi status belum dikonfigurasi sampai langkah C.

B. SERVICE RAILWAY BARU (JANGAN UBAH SERVICE LAVALINK YANG SUDAH ONLINE)
1. Buka positive-emotion > New / + New > GitHub Repo > denimusic-lavalink-lab.
   Jika private repo tidak muncul, beri akses Railway GitHub App ke repo itu.
   Pilih branch main. Nama service audio-gateway. Root Directory kosong / root.
2. Service audio-gateway > Variables. Masukkan:
   RAILWAY_DOCKERFILE_PATH=gateway/Dockerfile
   PORT=8080
   GATEWAY_SECRET=<password acak baru, minimal 32 karakter; berbeda dari Lavalink>
   LAVALINK_URL=https://lavalink-production-3e83880c.up.railway.app
   LAVALINK_PASSWORD=<password Lavalink baru, sama seperti service lavalink>
   Jangan memasukkan placeholder literal. Jangan tampilkan password di chat,
   screenshot, repo, atau frontend. Gunakan password manager.
3. Deploy. Jika build pertama terjadi sebelum variables disimpan, redeploy
   setelah semua variable masuk. Build log harus menunjukkan Dockerfile gateway,
   FFmpeg konversi demo, lalu runtime 'Deni gateway listening'.
4. Settings > Networking > Public Networking > Generate Domain > port 8080.
   Buka https://<domain-gateway>/healthz; respons {"ok":true} menguji proses
   Node saja, bukan Lavalink. Domain biasa tidak berisi halaman website.
5. Opsional health check path di Settings > Deploy: /healthz.
   Pastikan kuota RAM/CPU trial cukup untuk DUA service; monitor Usage.

C. VERCEL (PROJECT LAMA, BUKAN BUAT PROJECT BARU)
1. denimusic-lavalink-lab > Environment Variables > Add Environment Variable:
   GATEWAY_URL=https://<domain-gateway>   (tanpa /healthz, tanpa port)
   GATEWAY_SECRET=<persis sama seperti audio-gateway Railway>
   Production. Tandai Sensitive untuk secret bila tersedia.
2. Pertahankan LAVALINK_URL, LAVALINK_PASSWORD, AUDIO_BASE_URL,
   YOUTUBE_API_KEY dan JAMENDO_CLIENT_ID yang sudah dikonfigurasi.
   Redeploy Vercel, tunggu status Ready.
3. Buka https://denimusic-lavalink-lab.vercel.app, Ctrl+F5. Di iPhone tutup
   dan buka PWA kembali / refresh Safari. Versi 3.3 AUDIO GATEWAY harus terlihat.
   Jangan hapus data website jika koleksi belum dibackup.
4. Tombol Cek Gateway -> Gateway online, 2 audio, Lavalink 4.3.0 (bila koneksi
   berhasil). Jika Lavalink belum terhubung cek URL/password Railway gateway.
5. Tekan Tes Gateway; dua audio AAC masing-masing 42 detik masuk antrean.
   Jika Safari menolak autoplay, tekan Play sekali. Coba seek ke detik 20,
   lalu kunci layar > 50 detik. Pastikan audio kedua benar-benar terdengar.
   Bandingkan Safari dan PWA Home Screen. Uji kontrol Lock Screen/Dynamic Island.
6. Pilih audio lokal -> file dibaca lewat object URL tanpa upload, hanya sesi
   berjalan; tidak disimpan ke riwayat/favorit/playlist permanen. Dukungan codec
   mengikuti Safari, FLAC/OGG/Opus tidak dijamin di semua versi iOS.

D. KATALOG AUDIO MILIK SENDIRI (OPSIONAL, SETELAH DEMO SUKSES)
Gateway secara default hanya menyediakan 2 demo. Untuk sumber HTTPS tambahan
milik sendiri yang boleh didistribusikan, atur pada service audio-gateway:
APPROVED_AUDIO_ORIGIN=https://audio-domain-milikmu.example
APPROVED_AUDIO_JSON=[{"id":"lagu1","title":"Judul lagu","artist":"Nama artis","duration":180,"url":"https://audio-domain-milikmu.example/music/lagu1.mp3"}]
Ganti dengan domain/metadata yang benar; JSON satu baris. Maksimal 200 track,
file MP3/M4A/AAC/WAV/FLAC/OGG/Opus, tanpa query/redirect; server origin harus
mengirim audio content type + Content-Length, idealnya HTTP Range. Pakai origin
publik yang memang kamu kontrol dan file yang izinnya mencakup publikasi.
Jangan gunakan alamat internal, URL dengan token privat, atau konten tanpa izin.
Gateway tidak mengizinkan arbitrary user-supplied proxy URL. Demo dan katalog
ini dapat diakses pengunjung situs; jangan daftarkan rekaman pribadi rahasia.
Tombol Katalog Gateway memutar daftar ini; pencarian dan smart matching ikut
mencari katalog ini (maksimum 50 hasil). Link audio yang sama di-resolve lewat
gateway; jika tidak terdaftar, browser menggunakan direct URL lama.
Tidak ada upload cloud atau login pengguna di versi ini. R2 bisa ditambahkan
nanti; jangan menyimpan rahasia di APPROVED_AUDIO_JSON.

E. LAVASRC (OPSIONAL, BELUM DIPASANG OTOMATIS)
Lihat railway/lavasrc-optional.txt dari v3.2. Jangan menambahkan plugin sebelum
gateway dasar berfungsi. Gunakan kredensial API resmi dan izin katalog yang
sesuai. Setelah plugin berhasil: tambahkan LAVASRC_METADATA_ENABLED=true pada
service audio-gateway DAN Vercel. Gateway mencoba resolve metadata Spotify dan
Apple Music melalui Lavalink; rute Vercel lama tetap fallback. YouTube playlist
masih melalui YOUTUBE_API_KEY di Vercel, bukan melalui audio gateway.
Smart matching mencari judul/artis/durasi di Audius, Jamendo jika aktif, dan
katalog audio gateway. Tidak memutar lagu yang berbeda jika kecocokan gagal.
50 judul pertama dari API katalog; autoplay mencoba setelah import selesai.

F. TEKNIS / LIMITASI
/api/gateway Vercel -> gateway /api/health, /api/catalog, /api/resolve, /api/ticket.
Untuk audio, Vercel memberi HTTP 307 menuju URL tiket Railway (berlaku 2 jam);
byte audio tidak melewati Vercel Functions. Range request 206 dan 416 untuk file
lokal, diteruskan bila upstream mendukung. Maksimum respons remote 100 MiB,
6 request streaming bersamaan, 240 request/min global per proses. Koneksi remote
berbatas 120 detik. Tidak ada transcoding remote real-time. API kontrol gateway
memerlukan secret, tetapi rute katalog Vercel publik dan tiket dapat dipakai
pengunjung. Ini beta personal/public-audio lab, bukan service privat berakun.
Untuk produksi publik perlu auth pengguna, kuota per pengguna, monitoring dan
pengaturan biaya. Tidak ada pengujian langsung cloud atau iPhone pada build ini.
Media Session lama dipertahankan; iOS mengatur background, autoplay dan kontrol.
Tidak menjamin semua lagu populer tersedia. Tidak perlu bayar Railway dulu;
trial dapat cepat habis akibat menjalankan 2 service. Pantau Usage dan hentikan
service saat tidak digunakan jika diperlukan.

TEST: Node 22, npm test dari root (tidak memerlukan npm install). Paket sudah
memuat dua M4A untuk test lokal; Docker membangunnya dari MP3 demo asli lagi.
Baca TESTS.txt. Untuk development lokal saja: node gateway/server.cjs dengan
GATEWAY_SECRET minimal 32 char, PORT=8080. Jangan gunakan secret testing live.
