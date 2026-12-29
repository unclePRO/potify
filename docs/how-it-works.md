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
| A song YouTube removed is not tried again for 10 minutes | It will not come back in a few seconds |

**Seeking** works during the download because yt-dlp tells the full size at the start. If you jump ahead of the download, the player waits for that part. If the size is unknown, seeking starts working once the song is saved.

When a song has played for 15 seconds, the next one starts downloading, so there is no waiting between songs.

If YouTube does not have a song anymore, the player says so and skips it. After 5 of those in a row it stops. For any other error it stops at once, because the next song would most likely fail too.

## Queue

The queue has two parts. Songs you add by hand play first, and they stay when you click a song in another list. After them the list goes on from where it was.

Shuffle mixes the songs that are still to come, and turning it off brings the real order back. Loop has three steps: off, the whole list, one song.

## Loudness

Some songs are uploaded much quieter than others. When a song is saved, ffmpeg measures it once, and the number is kept in `songs_cache/loudness.json`. The player then makes quiet songs louder, up to 6 dB, with a limiter so nothing distorts. Loud songs are left alone.

A new song is measured when its download ends, so the first time it gets louder slowly after a few seconds. On iPhone this is off, because it would stop the music when the screen locks.

## Saved songs

They are in `songs_cache/`, named by their YouTube ID. When the folder is larger than `MAX_CACHE_GB`, the songs you have not played for the longest time are deleted until it is 10% below the limit. It is safe to delete the folder yourself.

## Search

Results come from YouTube through `yt-search`. Videos over 20 minutes, karaoke, one-hour loops and live versions are left out, unless you type those words yourself.

## Login

Google login through NextAuth. The email has to be in `ALLOWED_EMAILS`, and the server checks it again on every request. With `GUESTS_CAN_PLAY=true`, searching and playing skip this check. Liked songs are in MongoDB, in the `liked_songs` collection.

## The player bar

On a computer the progress bar is the thin line on top of the player. Hover to see the circle, then click or drag. The song jumps when you let go.

Space plays and pauses. Media keys, headphone buttons and the lock screen work too.

Volume, the sidebar and the queue panel are remembered in your browser.

## Where things are

```
potify/
├── src/
│   ├── app/            pages, and the API in app/api/
│   ├── components/     layout/, player/, home/, ui/ (shared pieces)
│   ├── services/       ytdlp.js (downloads), search.js, loudness.js
│   ├── lib/            login check, database, cache cleanup, shuffle
│   └── store/          usePlayerStore.js: song, queue, likes
│                       useSettingsStore.js: volume, sidebar, queue open or not
├── public/             images and icons
├── docs/               these pages
├── bin/                yt-dlp.exe and ffmpeg.exe on Windows, not in git
└── songs_cache/        saved songs, not in git
```

| To change | Open |
| --- | --- |
| How songs are downloaded | `src/services/ytdlp.js` |
| What search leaves out | `src/services/search.js` |
| Queue, shuffle, loop, next and previous | `src/store/usePlayerStore.js` |
| The player | `src/components/player/AudioPlayer.js` |
| How much louder quiet songs get | `src/services/loudness.js` |
| Space, media keys and lock screen | `src/components/player/useMediaControls.js` |
| Colors, fonts and animations | `src/app/globals.css` |
| The rows in a list | `src/components/ui/SongList.js` |
| Icons | `src/components/ui/Icon.js` |
| Who gets in | `src/lib/allowedEmails.js` |
