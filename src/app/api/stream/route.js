import fs from 'fs';
import { Readable } from 'stream';
import { checkUser } from '@/lib/checkUser';
import { isValidVidId, getSavedSong, downloadSong, waitForStart, readWhileDownloading } from '@/services/ytdlp';

// "bytes=100-200" -> { start, end }, null if there is no range, false if its not possible
function getRange(req, size) {
    const match = (req.headers.get('range') || '').match(/^bytes=(\d*)-(\d*)$/);
    if (!match || (!match[1] && !match[2])) return null;

    let start = Number(match[1]);
    let end = match[2] ? Number(match[2]) : size - 1;

    // "bytes=-500" means the last 500 bytes
    if (!match[1]) {
        start = Math.max(0, size - Number(match[2]));
        end = size - 1;
    }

    end = Math.min(end, size - 1);
    if (start > end) return false;
    return { start, end };
}

// size is needed for seeking, getStream gives the audio from start to end
function sendSong(req, size, getStream) {
    const range = getRange(req, size);

    if (range === false) {
        return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}` } });
    }

    const { start, end } = range || { start: 0, end: size - 1 };
    const headers = {
        'Content-Type': 'audio/mp4',
        'Accept-Ranges': 'bytes',
        'Content-Length': String(end - start + 1),
    };
    if (range) headers['Content-Range'] = `bytes ${start}-${end}/${size}`;

    return new Response(toWebStream(req, getStream(start, end)), { status: range ? 206 : 200, headers });
}

function toWebStream(req, stream) {
    // user skipped the song or closed the tab
    req.signal.addEventListener('abort', () => stream.destroy());
    stream.on('error', () => {});
    return Readable.toWeb(stream);
}

export async function GET(req) {
    const user = await checkUser();
    if (!user) return Response.json({ error: 'You must be logged in to play songs' }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const vidId = searchParams.get('id');
    if (!isValidVidId(vidId)) return Response.json({ error: 'Invalid video ID' }, { status: 400 });

    // play from cache
    const savedSong = getSavedSong(vidId);
    if (savedSong) {
        console.log(`Playing ${vidId} from HDD Cache`);
        return sendSong(req, savedSong.size, (start, end) => fs.createReadStream(savedSong.filePath, { start, end }));
    }

    // play from ytdlp, while its downloading
    const download = downloadSong(vidId);
    const started = await waitForStart(download);
    if (!started) return Response.json({ error: 'Could not get this song from YouTube', isGone: download.isGone }, { status: 502 });

    if (download.totalSize) {
        return sendSong(req, download.totalSize, (start, end) => Readable.from(readWhileDownloading(download, start, end)));
    }

    // youtube didnt tell the size, so no seeking till its saved
    const stream = Readable.from(readWhileDownloading(download, 0, Infinity));
    return new Response(toWebStream(req, stream), { headers: { 'Content-Type': 'audio/mp4' } });
}
