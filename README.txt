DENI MUSIC — iOS LAB / PREPARATION FOR BITCHORD
Ini add-on independen berbasis kontrak API Deni Music v3.5, BUKAN fork BitChord.
Source BitChord lengkap tidak dapat diunduh dari lingkungan pembuatan. Unduh dari
https://github.com/kushagrasinghx/BitChord/archive/refs/heads/main.zip dan kirim
ZIP asli untuk integrasi langsung. Pertahankan GPL-3.0 dan atribusi ketika fork dibuat.

DEPLOY UJI: di repo denimusic-lavalink-lab, buka public, upload folder bitlab.
Jangan mengganti public/index.html, sw.js, api, atau konfigurasi Railway. Commit.
Vercel Ready -> https://denimusic-lavalink-lab.vercel.app/bitlab/index.html
Safari -> Share -> Add to Home Screen. Nama Deni iOS Lab. Scope service worker
terpisah; cache shell saja, bukan stream. Tidak perlu env baru.

Putar NodeLink menggunakan katalog yang sudah terdaftar (biasanya 2 demo).
File lokal diputar langsung dan hanya berlaku selama sesi. Link HTTPS audio
langsung hanya untuk file yang diizinkan. Link YouTube/Spotify/Apple Music hanya
mengimpor metadata dengan API lama; tidak menghasilkan audio atau menambah
katalog. Katalog eksternal belum terselesaikan. Pemutaran otomatis dapat
memerlukan ketukan Play; background/lock screen/auto-next perlu uji perangkat.

Modul adapter.mjs siap digunakan sebagai referensi untuk adaptor React/TS nanti.
Tidak menggunakan Shaka, crossfade atau source BitChord aktual. Tidak ada
pengujian browser/live server. Sintaks JS dan 7 assertions adapter lulus.
