import fs from 'fs';
import path from 'path';
import { spawn } from 'child_process';
import { getTool } from '@/lib/tools';

const listPath = path.join(process.cwd(), 'songs_cache', 'loudness.json');
const GOAL = -9;       // in LUFS, about how loud most new songs are
const MAX_BOOST = 6;   // in dB, more than this starts to sound bad

// one measurement at a time, so the old laptop survives
let lastJob = Promise.resolve();

function readList() {
    try {
        return JSON.parse(fs.readFileSync(listPath, 'utf8'));
    } catch {
        return {};
    }
}

// loudness of the whole song in LUFS, null if ffmpeg cant tell
function measure(filePath) {
    return new Promise((resolve) => {
        const ffmpeg = spawn(getTool('ffmpeg'), ['-hide_banner', '-nostats', '-i', filePath, '-vn', '-af', 'ebur128=framelog=quiet', '-f', 'null', '-']);

        let output = '';
        ffmpeg.stderr.on('data', (data) => { output += data.toString(); });
        ffmpeg.on('error', () => {
            console.error('ffmpeg is not installed, so quiet songs stay quiet');
            resolve(null);
        });
        ffmpeg.on('close', () => {
            const match = output.match(/I:\s+(-?[\d.]+) LUFS/);
            resolve(match ? Number(match[1]) : null);
        });
    });
}

// how much louder this song should be in dB, 0 if its already loud enough
export async function getBoost(vidId, filePath) {
    let loudness = readList()[vidId];

    if (loudness === undefined) {
        const job = lastJob.then(() => readList()[vidId] ?? measure(filePath));
        lastJob = job.catch(() => {});
        loudness = await job;
        if (loudness === null) return 0;

        fs.writeFileSync(listPath, JSON.stringify({ ...readList(), [vidId]: loudness }));
    }

    // below -50 is basically silence, boosting that only makes noise
    if (loudness < -50) return 0;
    return Math.min(MAX_BOOST, Math.max(0, GOAL - loudness));
}
