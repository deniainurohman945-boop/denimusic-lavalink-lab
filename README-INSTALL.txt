DENI MUSIC v4.0 ALPHA — BITCHORD ENGINE PORT
============================================
Paket tambahan frontend, bukan pengganti v3.5 dan bukan seluruh BitChord Web.
Berasal dari ZIP BitChord-main yang Anda unggah, snapshot 14 Desember 2026.

INSTALASI (tanpa terminal)
1. Ekstrak ZIP. Buka GitHub repo denimusic-lavalink-lab yang sudah memakai v3.5.
2. Masuk folder public. Klik Add file > Upload files, drag folder bitlab-v4
   dari folder public hasil ekstrak. Commit ke main. Pastikan path di GitHub
   menjadi public/bitlab-v4/index.html, bukan public/public/bitlab-v4/index.html.
3. Vercel otomatis deploy. Tidak perlu mengubah konfigurasi maupun environment
   variables. Railway Gateway dan NodeLink tetap berjalan seperti sebelumnya.
4. Setelah Ready, buka https://denimusic-lavalink-lab.vercel.app/bitlab-v4/index.html
5. Di Safari iPhone: Share > Add to Home Screen. Buka ikon baru Deni BitLab.
   PWA ini scope /bitlab-v4/ sendiri. v3.5 tetap ada di root URL.

UJI
- Home > Cek server. Pastikan NodeLink online, kemudian Putar demo.
- Now Playing: play/pause, next, seek, repeat, shuffle, favorit.
- Library: pilih file audio pribadi. Now Playing: impor file LRC pribadi.
- Uji Home Screen, layar terkunci, kontrol Lock Screen/Dynamic Island dan
  perpindahan antar lagu. iOS dapat menangguhkan pemutaran; jangan force close.
- Search: mencari kandidat audio melalui Gateway, Audius, Jamendo.
- Katalog eksternal: NodeLink search metadata, Buka mengarah ke sumber resmi.
- Import & Play: link Audius/Jamendo atau link audio yang disetujui Gateway;
  YouTube, Spotify, Apple Music diimpor sebagai metadata, dicocokkan dengan
  kandidat audio. Maksimal 50 metadata per permintaan. Jika tak ada kecocokan,
  antrean lama dipertahankan. Safari mungkin meminta satu ketukan Play setelah
  import. Katalog dan izin tiap penyedia berbeda. Tidak ada ekstraksi audio
  YouTube, streaming ulang Spotify/Apple Music, atau jaminan bebas iklan.
- Favorit disimpan terpisah dari aplikasi lama. File lokal hanya di sesi ini.
- Service worker menyimpan shell saja, tidak menyimpan musik atau API.

BATASAN DAN PENGUJIAN
Port asli modul TypeScript antrean timeline, trackMatcher dan parser/model LRC.
UI baru ringan; bukan port penuh React/Shaka/extension BitChord. Tidak ada
crossfade/EQ, lyrics provider otomatis, word-by-word UI, Listen Together.
Kompilasi TypeScript strict dan node --test tests.mjs: 8/8 lulus; syntax JS lulus.
Percobaan Chromium headless terhalang ERR_BLOCKED_BY_ADMINISTRATOR saat membuka
localhost, sehingga tes browser tidak selesai. Belum diuji cloud/iPhone.
Tidak ada API baru atau server tambahan. SOURCE.txt dan LICENSE.txt disertakan;
source TS asli dan frontend lengkap tersedia. Distribusi frontend GPL-3.0.
