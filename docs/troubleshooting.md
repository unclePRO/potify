<p align="center"><sub><b>POTIFY</b> &nbsp;/&nbsp; docs</sub></p>
<p align="center"><sub><a href="README.md">Docs</a> · <a href="setup.md">Setup</a> · <a href="how-it-works.md">How it works</a> · <a href="troubleshooting.md">Help</a> · <a href="roadmap.md">Roadmap</a></sub></p>

# Help

*Problems and fixes.*

## "Couldn't play this song"

Look at the terminal. The line `Download failed for ...` has the reason.

| Reason | Fix |
| --- | --- |
| `could not start yt-dlp` | It is not installed, or not found. See [Setup](setup.md#requirements) |
| `HTTP Error 403`, or missing formats | yt-dlp is old. Run `yt-dlp -U` |
| `Sign in to confirm` | YouTube is blocking your connection for now. Wait, or try another network. Saved songs still play |
| `HDD write error` | The disk is full, or the folder is read-only |

To test yt-dlp without Potify:

```bash
yt-dlp -f "ba[ext=m4a]" --js-runtimes node "https://www.youtube.com/watch?v=i3MKTm-49uI"
```

If this fails too, the problem is not in Potify.

## A song was skipped

YouTube does not have it anymore, or it is blocked in your country. Search for another upload of the same song.

## Some songs are still quiet

Check that `ffmpeg -version` works, then play the song again. On iPhone all songs keep their own loudness.

## Google says access denied

Your email is not in `ALLOWED_EMAILS`, or the app was not restarted after you added it.

## Google says redirect_uri_mismatch

Add `http://localhost:3000/api/auth/callback/google` to your OAuth client in the Google Cloud Console.

## Strange errors after switching between Linux and Windows

```bash
rm -rf .next
npm install
```

## npm shows vulnerabilities

Some are inside packages that have no fix yet. Do not run `npm audit fix --force`: it installs a very old `yt-search`, and search stops working.
