<p align="center"><sub><b>POTIFY</b> &nbsp;/&nbsp; docs</sub></p>
<p align="center"><sub><a href="README.md">Docs</a> · <a href="setup.md">Setup</a> · <a href="how-it-works.md">How it works</a> · <a href="troubleshooting.md">Help</a> · <a href="roadmap.md">Roadmap</a></sub></p>

# Setup

*From nothing to the first song.*

## Requirements

| | |
| --- | --- |
| Node.js | 22 or newer |
| MongoDB | On your computer, or a free cluster on [Atlas](https://www.mongodb.com/atlas) |
| yt-dlp | A recent version. Old ones stop working with YouTube |
| ffmpeg | Optional. Makes quiet songs louder |
| Google login | An OAuth client from the [Google Cloud Console](https://console.cloud.google.com/apis/credentials) |

### yt-dlp on Linux

Use the official file, since the one from your package manager can be old:

```bash
mkdir -p ~/.local/bin
curl -L https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp_linux -o ~/.local/bin/yt-dlp
chmod +x ~/.local/bin/yt-dlp
yt-dlp --version
```

### yt-dlp on Windows

Download `yt-dlp.exe` from the [releases page](https://github.com/yt-dlp/yt-dlp/releases/latest) and put it in a folder named `bin` inside the project. Git ignores that folder.

### ffmpeg

Potify works without it, but quiet songs stay quiet.

| | |
| --- | --- |
| Linux | Install `ffmpeg` from your package manager. Check it with `ffmpeg -version` |
| Windows | Get a [build](https://www.gyan.dev/ffmpeg/builds/) and put `ffmpeg.exe` in the `bin` folder, next to `yt-dlp.exe` |

## Keys

Make a file named `.env.local` in the project folder:

```env
MONGODB_URI=your_mongodb_connection_string
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
NEXTAUTH_SECRET=any_long_random_text
NEXTAUTH_URL=http://localhost:3000
ALLOWED_EMAILS=you@gmail.com
```

| Key | What it is |
| --- | --- |
| `NEXTAUTH_SECRET` | Make one with `openssl rand -base64 32` |
| `ALLOWED_EMAILS` | Who can log in. Without it, nobody can |
| `GUESTS_CAN_PLAY` | Optional. `true` lets everyone search and play without a login |
| `MAX_CACHE_GB` | Optional. Space for saved songs, 50 if you leave it out |

In the Google Cloud Console, add this redirect address to your OAuth client:

```
http://localhost:3000/api/auth/callback/google
```

## Run

```bash
npm install
npm run dev
```

Open [localhost:3000](http://localhost:3000) and log in.

To try it on a phone on the same wifi, open the `Network` address that the terminal shows. Google login does not work on that address, so set `GUESTS_CAN_PLAY=true` first.

For daily use, the built version is faster:

```bash
npm run build
npm start
```

## Who can log in

Only the emails in `ALLOWED_EMAILS`. Separate them with commas and restart the app:

```env
ALLOWED_EMAILS=you@gmail.com,friend@gmail.com
```

Searching and playing need a login, so nobody else can use your computer to download songs. With `GUESTS_CAN_PLAY=true` they work without one, and only liked songs need a login. Keep it off when Potify is open to the internet: anyone could start downloads, and YouTube can block your connection for that.

## Updating

| What | How |
| --- | --- |
| Potify | `git pull`, then `npm install` |
| yt-dlp on Linux | `yt-dlp -U` |
| yt-dlp on Windows | `bin/yt-dlp.exe -U` |

## One folder for Linux and Windows

This works. Run `npm install` each time you switch, because some packages install different files for each system.
