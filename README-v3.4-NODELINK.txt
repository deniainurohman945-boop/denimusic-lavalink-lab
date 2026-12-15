DENI MUSIC 3.4 — NODELINK LAB
Update v3.3 + diagnostic patch. Tidak perlu service baru. NodeLink diuji user
secara CMD dengan demo-a.mp3; integrasi baru belum diuji di cloud/iPhone.

1. Railway: service denimusic-lavalink-lab (Audio Gateway PORT 8080), bukan
   service nodelink atau lavalink. Tambah Variables:
   NODELINK_URL=https://nodelink-production-f744238d.up.railway.app
   NODELINK_PASSWORD=<password NodeLink baru yang sama persis dengan service nodelink>
   NODELINK_DEMO_BASE_URL=https://denimusic-lavalink-lab.vercel.app/demo/
   Jangan masukkan placeholder literal. Ganti password NodeLink yang sempat
   terlihat di screenshot. Jika juga digunakan di Lavalink/Gateway, rotasi
   semua password tersebut secara terpisah dan update semua pemakainya.
   Pertahankan variables lama, RAILWAY_DOCKERFILE_PATH=gateway/Dockerfile.
   Di nodelink, NODELINK_API_ENABLELOADSTREAMENDPOINT=true tetap aktif.
   Pastikan source HTTP aktif dan YouTube tetap dinonaktifkan untuk lab ini.
2. Backup koleksi lokal lewat Settings > Ekspor JSON. Ekstrak ZIP ini. Upload
   seluruh isi ke repo denimusic-lavalink-lab yang sama, Commit ke main.
   Pastikan gateway/nodelink.cjs dan gateway/Dockerfile ikut terunggah.
   Railway dan Vercel akan deploy dari main; jika tidak, redeploy manual.
   Tidak perlu variabel baru di Vercel; jangan menaruh secret NodeLink di web.
3. Tunggu Railway Online dan Vercel Ready, buka website, Ctrl+F5. Pada iPhone
   tutup/buka ulang Safari/PWA. Harus terlihat 3.4 NODELINK LAB.
4. Buka https://denimusic-lavalink-lab.vercel.app/api/gateway?mode=nodelink-health
   Harapan: configured:true, ok:true, version:3.10.0, tracks:2.
   Jika configured:false, periksa 3 variables di gateway (bukan di Vercel).
   Jika ok:false, cek password/domain NodeLink dan deployment.
5. Home > NodeLink Engine > Cek NodeLink > Tes NodeLink. Dua demo akan masuk
   antrean. Jika Safari meminta gesture, tekan Play. WAV dibuat terlebih dahulu
   oleh NodeLink, disimpan sementara di memori Gateway, lalu diputar via tiket
   HTTPS bertanda tangan; pemrosesan awal bisa lambat. Uji seek, auto next,
   lock screen > 50 detik dan Dynamic Island. Tombol Tes Gateway lama tetap ada.
6. Katalog NodeLink juga mencakup URL HTTP audio HTTPS yang didaftarkan admin
   melalui APPROVED_AUDIO_JSON / APPROVED_AUDIO_ORIGIN (README.txt bagian D).
   Hanya sumber yang diizinkan. Tidak menerima URL atau encoded track bebas
   pada endpoint NodeLink gateway. Tidak ada akses ke token dari browser.
   Tidak ada perubahan matcher YouTube/Spotify; 50 lagu komersial sebelumnya
   dapat tetap tidak cocok. NodeLink tidak memberi lisensi atau hak streaming.

Limitasi: beta pribadi dengan katalog publik, bukan layanan privat berakun.
WAV dikumpulkan sebelum dikirim (bukan low-latency live streaming); maksimal
48 MiB per file, satu proses pemuatan bersamaan, cache 1 file selama 5 menit,
timeout NodeLink 90 detik, batas global Gateway lama tetap. File panjang dapat
gagal; jangan gunakan untuk livestream. Tidak ada fallback WAV otomatis ke
AAC (tombol Gateway lama tetap dapat digunakan). Seek didukung pada file WAV
lengkap. Tidak ada pengujian cloud/iPhone dari pembuat paket ini. Tiga service
Railway menggunakan kredit; monitor Usage. Jangan hapus Lavalink dulu.

Test: npm test (Node 22, tidak perlu npm install). 13 test: 10 lama + 3 baru;
HTTP lokal gateway asli, upstream NodeLink mock, WAV fixture sintetis, bukan
stream NodeLink live. Pertahankan source diagnostic patch.
