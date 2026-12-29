import fs from 'fs';
import path from 'path';
import { spawn } from 'child_process';
import { enforceCacheLimit } from '@/lib/cacheManager';
import { getTool } from '@/lib/tools';

const cacheDir = path.join(process.cwd(), 'songs_cache');
const MIN_SONG_SIZE = 50000;   // smaller than this is never a real song
const MAX_DOWNLOADS = 3;       // at the same time, so the old laptop survives
const RETRY_AFTER = 5000;      // browser retries failed songs on its own, dont start yt-dlp again each time
const GONE_FOR = 10 * 60 * 1000; // songs youtube doesnt have, no need to ask again and again

// what youtube says when a song can never play: deleted, private, blocked in your country, 18+
const goneErrors = /video unavailable|video is not available|private video|been removed|been terminated|in your country|confirm your age|members-only|members only/i;

// songs downloading right now: vidId -> download
// kept on global so hot reload in dev doesnt lose them (same as mongodb.js)
if (!global._potifyDownloads) global._potifyDownloads = new Map();
const downloads = global._potifyDownloads;

// youtube ids are always 11 of these characters, so "../something" can never pass
export function isValidVidId(vidId) {
    return /^[A-Za-z0-9_-]{11}$/.test(vidId || '');
}

function getSongPath(vidId) {
    return path.join(cacheDir, `${vidId}.m4a`);
}

// finished song on disk, or null
export function getSavedSong(vidId) {
    const filePath = getSongPath(vidId);
    if (!fs.existsSync(filePath)) return null;

    const { size } = fs.statSync(filePath);
    if (size > MIN_SONG_SIZE) return { filePath, size };

    console.log(`Corrupt cache file found for ${vidId}. Deleting...`);
    fs.unlinkSync(filePath);
    return null;
}

// starts a download, or joins the one already running (or just failed) for this song
export function downloadSong(vidId) {
    const running = downloads.get(vidId);
    if (running) return running;

    // too many downloads: stop the oldest one nobody is listening to
    const active = [...downloads.values()].filter((d) => d.status === 'running');
    if (active.length >= MAX_DOWNLOADS) {
        const unused = active.find((d) => d.listeners === 0);
        if (unused) {
            downloads.delete(unused.vidId);
            unused.process.kill('SIGKILL');
        }
    }

    fs.mkdirSync(cacheDir, { recursive: true });
    console.log(`Fetching ${vidId} live from YouTube`);

    const ytdlp = spawn(getTool('yt-dlp'), [
        '-o', '-',
        '-f', 'ba[ext=m4a]/ba/b[height<=360]/b',
        '--no-playlist',
        '--quiet',
        '--no-warnings',
        '--print', 'before_dl:potify_size=%(filesize)s', // comes on stderr, stdout is only audio
        '--add-header', 'referer:youtube.com',
        '--add-header', 'user-agent:Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        '--js-runtimes', 'node',
        `https://www.youtube.com/watch?v=${vidId}`
    ]);

    // song goes in a .part file first, and gets its real name only when its complete
    const tempPath = `${getSongPath(vidId)}.${Date.now()}.part`;
    const writeStream = fs.createWriteStream(tempPath);

    const download = {
        vidId,
        process: ytdlp,
        tempPath,
        songPath: getSongPath(vidId),
        totalSize: null,    // full size in bytes, null if youtube didnt tell
        listeners: 0,
        status: 'running',  // running, done or failed
        error: '',
        isGone: false,      // youtube doesnt have this song anymore
        savedBytes: () => writeStream.bytesWritten,
    };
    downloads.set(vidId, download);

    const finish = (error) => {
        if (download.status !== 'running') return;

        const size = writeStream.bytesWritten;
        if (!error && size <= MIN_SONG_SIZE) error = 'yt-dlp gave an empty file';
        if (!error && download.totalSize && size !== download.totalSize) error = 'song is incomplete';

        if (!error) {
            try {
                fs.renameSync(tempPath, getSongPath(vidId));
            } catch (err) {
                error = `could not save the song: ${err.message}`;
            }
        }

        // the song can already be downloading again, dont remove that one
        const forget = () => {
            if (downloads.get(vidId) === download) downloads.delete(vidId);
        };

        if (error) {
            console.error(`Download failed for ${vidId}: ${error}`);
            download.error = error;
            download.status = 'failed';
            download.isGone = goneErrors.test(error);
            fs.rmSync(tempPath, { force: true });
            setTimeout(forget, download.isGone ? GONE_FOR : RETRY_AFTER);
            return;
        }

        console.log(`Saved ${vidId} to HDD Cache`);
        download.status = 'done';
        forget();
        enforceCacheLimit();
    };

    let messages = '';
    ytdlp.stderr.on('data', (data) => {
        messages += data.toString();
        const size = messages.match(/potify_size=(\d+)\s/);
        if (size) download.totalSize = Number(size[1]);
    });

    ytdlp.stdout.pipe(writeStream);

    writeStream.on('error', (err) => {
        ytdlp.kill('SIGKILL');
        finish(`HDD write error: ${err.message}`);
    });

    // yt-dlp is not installed or cant run
    ytdlp.on('error', (err) => {
        writeStream.destroy();
        finish(`could not start yt-dlp: ${err.message}`);
    });

    // yt-dlp is closed, now wait for the disk to finish writing
    ytdlp.on('close', (code) => {
        if (download.status !== 'running') return;
        const error = code === 0 ? null : (messages.replace(/potify_size=\S+\s*/, '').trim() || `yt-dlp stopped (${code})`);

        if (writeStream.writableFinished) finish(error);
        else writeStream.end(() => finish(error));
    });

    return download;
}

// waits till the first bytes of the song are on disk, false if the download failed
export async function waitForStart(download) {
    while (download.status === 'running' && download.savedBytes() === 0) {
        await sleep(100);
    }
    return download.status !== 'failed';
}

// waits till the song is saved, if its downloading
export async function waitForSave(vidId, signal) {
    while (downloads.get(vidId)?.status === 'running' && !signal.aborted) {
        await sleep(300);
    }
}

// reads a song while its still downloading, waits when it catches up
export async function* readWhileDownloading(download, start, end) {
    // if the download just finished, the .part file already has its real name
    const file = await fs.promises.open(download.tempPath, 'r')
        .catch(() => fs.promises.open(download.songPath, 'r'));

    download.listeners++;
    try {
        let position = start;

        while (position <= end) {
            const available = Math.min(download.savedBytes(), end + 1) - position;

            if (available <= 0) {
                if (download.status === 'done') return;
                if (download.status === 'failed') throw new Error(download.error);
                await sleep(100);
                continue;
            }

            const buffer = Buffer.alloc(Math.min(available, 64 * 1024));
            const { bytesRead } = await file.read(buffer, 0, buffer.length, position);
            if (bytesRead === 0) {
                await sleep(100);
                continue;
            }

            position += bytesRead;
            yield buffer.subarray(0, bytesRead);
        }
    } finally {
        download.listeners--;
        await file.close();
    }
}

function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}
