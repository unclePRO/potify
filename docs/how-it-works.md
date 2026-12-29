<p align="center"><sub><b>POTIFY</b> &nbsp;/&nbsp; docs</sub></p>
<p align="center"><sub><a href="README.md">Docs</a> · <a href="setup.md">Setup</a> · <a href="how-it-works.md">How it works</a> · <a href="troubleshooting.md">Help</a> · <a href="roadmap.md">Roadmap</a></sub></p>

# How it works

*What happens behind the play button, and where to find it.*

## Playing a song

1. The player asks `/api/stream?id=...` for the song.
2. The server checks your login and the song ID.
3. If the song is on disk, it plays from there.
4. If not, yt-dlp starts downloading it, and the player gets the part that is already there while the rest arrives.
5. When the song is complete, it is saved for next time.

A few rules keep this safe:

| Rule | Why |
| --- | --- |
| A download is a `.part` file until it is complete | A half song is never saved as a full one |
| One download per song | Two people can start the same song without a second download |
| Skipping does not stop the download | The song is ready if you come back |
| With 3 downloads running, the oldest one nobody listens to is stopped | Skipping fast does not slow down an old laptop |
| A failed song is not tried again for 5 seconds | The browser retries by itself, and would start yt-dlp again and again |

**Seeking** works during the download because yt-dlp tells the full size at the start. If you jump ahead of the download, the player waits for that part. If the size is unknown, seeking starts working once the song is saved.

## Saved songs

They are in `songs_cache/`, named by their YouTube ID. When the folder is larger than `MAX_CACHE_GB`, the songs you have not played for the longest time are deleted until it is 10% below the limit. It is safe to delete the folder yourself.

## Search

Results come from YouTube through `yt-search`. Videos over 20 minutes, karaoke, one-hour loops and live versions are left out, unless you type those words yourself.

## Login

Google login through NextAuth. The email has to be in `ALLOWED_EMAILS`, and the server checks it again on every request. Liked songs are in MongoDB, in the `liked_songs` collection.

## The player bar

On a computer the whole bar is the progress bar. It fills with crimson from left to right, and a click or drag on any empty part jumps there. Volume, the sidebar and the queue panel are remembered in your browser.

## Where things are

```
potify/
├── src/
│   ├── app/            pages, and the API in app/api/
│   ├── components/     layout/, player/, home/, ui/ (shared pieces)
│   ├── services/       ytdlp.js (downloads), search.js
│   ├── lib/            login check, database, cache cleanup
│   └── store/          usePlayerStore.js: song, queue, likes
│                       useSettingsStore.js: volume, sidebar, queue open or not
├── public/             images and icons
├── docs/               these pages
├── bin/                yt-dlp.exe on Windows, not in git
└── songs_cache/        saved songs, not in git
```

| To change | Open |
| --- | --- |
| How songs are downloaded | `src/services/ytdlp.js` |
| What search leaves out | `src/services/search.js` |
| Queue, next and previous | `src/store/usePlayerStore.js` |
| The player | `src/components/player/AudioPlayer.js` |
| Colors, fonts and animations | `src/app/globals.css` |
| The rows in a list | `src/components/ui/SongList.js` |
| Icons | `src/components/ui/Icon.js` |
| Who gets in | `src/lib/allowedEmails.js` |
