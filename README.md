<div align="center">

<img alt="Potify" src="docs/images/banner.png" width="100%">

<br>

**Your own music player, on your own laptop.**

<img alt="Next.js 16" src="https://img.shields.io/badge/Next.js-16-22120A?style=flat-square&logo=nextdotjs&logoColor=white">
<img alt="Linux and Windows" src="https://img.shields.io/badge/runs%20on-Linux%20%7C%20Windows-84462D?style=flat-square">
<img alt="Status: work in progress" src="https://img.shields.io/badge/status-work%20in%20progress-D0103A?style=flat-square&labelColor=22120A">

</div>

<br>

Potify is a self-hosted music player that works in the browser. Search for a song, play it, and it stays saved on your disk, so the next play is instant.

<img alt="Potify on a computer" src="docs/images/desktop.png" width="76%"> <img alt="Potify on a phone" src="docs/images/phone.png" width="21.9%">

## What you get

- Search and play, with seeking even while a song is still downloading
- Every song you play is saved on disk, up to a size you choose
- A queue you can see and change, shuffle and loop
- Quiet songs are made louder, so you do not have to touch the volume
- Media keys, headphone buttons and lock screen controls
- One design for phone and computer
- Liked songs, saved to your account
- Google login, only for the emails you allow

Playlists and lyrics are on the way. See the [roadmap](docs/roadmap.md).

## Run it

You need Node.js, MongoDB and [yt-dlp](https://github.com/yt-dlp/yt-dlp). With [ffmpeg](https://ffmpeg.org), quiet songs get louder too.

```bash
git clone https://github.com/unclepro/potify.git
cd potify
npm install
npm run dev
```

It needs a few keys in `.env.local` first. The [setup guide](docs/setup.md) has every step.

## Documentation

| | |
| --- | --- |
| [Setup](docs/setup.md) | Requirements, keys, Linux and Windows, updating |
| [How it works](docs/how-it-works.md) | Playing, saving, login, and where the code is |
| [Help](docs/troubleshooting.md) | Problems and fixes |
| [Roadmap](docs/roadmap.md) | What is done and what comes next |

## Good to know

Potify is a personal project for learning, meant for you and a few friends. It is not connected to Spotify or YouTube. Respect the terms of the sites you use and the artists you listen to.

Made by [unclePRO](https://github.com/unclepro). Built with [Next.js](https://nextjs.org) and [yt-dlp](https://github.com/yt-dlp/yt-dlp).
