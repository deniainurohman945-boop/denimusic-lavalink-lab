DENI MUSIC 2.0 — PWA iOS | Netlify manual deployment
====================================================
Upgrade from the original Deni Music PWA. No npm, Expo, Apple ID or build needed.

UPDATE WITHOUT LOSING LIBRARY
1. In the existing iPhone app, open Settings (gear) > Ekspor koleksi JSON.
   Save the backup to Files if Safari offers the download/share sheet.
2. Extract this ZIP to a new Windows folder. The index.html must be at its root.
3. Sign in to https://app.netlify.com/ on the PC. Open your EXISTING Deni Music
   project, then Deploys. Drag the extracted folder to the manual deploy area.
   Do NOT create a new project or rename your hostname. The same origin and
   storage context are needed to retain local favorites, playlists and history.
4. Once published, open the existing Home Screen app. Close it fully and reopen
   if necessary. Check the gear menu for Deni Music 2.0. If needed, choose Muat
   ulang aplikasi. Do not clear Safari/site data or delete the Home Screen app.
5. If your library is missing, Settings > Import / pulihkan koleksi > select
   backup JSON > confirm merge. It accepts the old v1 export.
6. Rollback: in the same Netlify project, Deploys > select the successful v1
   deploy > Publish deploy (if available), or redeploy the original v1 folder.
   Reopen the app. v2 keeps the original localStorage key.

WHAT IS NEW
- Home: recently played carousel, personal mix (tap Buat mix). Mix is a simple
  recommendation based on the last track's genre or artist, not AI profiling.
- Now Playing: cover-dependent color when CORS allows image sampling; otherwise
  a deterministic fallback color. Original media engine and commands retained.
- Lyrics: tap Lirik > Cari di LRCLIB, or import your own LRC/TXT file. The request
  sends track title, artist and duration to LRCLIB only when you tap search.
  Synced lyrics highlight by playback position; tap a line to seek. Availability
  depends on the provider and match. No lyrics are bundled; use permitted files.
- Queue: track menu > Putar berikutnya or add at end; Now Playing > queue icon
  to reorder or remove songs other than the current one.
- Search: recent queries are saved locally, with a clear button.
- Settings: export and merge JSON backup of collections. Import is not a full
  restore of all settings; favorites/history/playlists are merged by IDs.
- All earlier features preserved, including the single HTML audio element and
  Media Session commands for iOS. Netlify serves only UI files.

LIMITS & TESTS
The audio remains the original Audius stream. There is no selectable bitrate,
no equalizer and no crossfade in v2: adding Web Audio can mute cross-origin
streams and a second audio element can affect iOS background playback.
No offline audio downloads. Service worker caches the interface only.
Chromium UI simulation passed with stubbed storage, API and media playback:
legacy library, favorites, lyrics search and LRC import, seek/highlight, queue
reorder/next, playlist, mix, search history and JSON import. JS syntax checked.
Browser network navigation was blocked in the test environment. Actual streaming,
LRCLIB network, offline service worker and iOS behavior were not verified.
On iPhone, test play/pause, lock screen, Dynamic Island, AirPods, next while
locked, sleep timer and backup export. iOS can suspend web apps in background.

References: https://lrclib.net/docs
https://docs.netlify.com/manage/projects/add-new-project/
https://www.w3.org/TR/webaudio/
