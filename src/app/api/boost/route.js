import { checkUser } from '@/lib/checkUser';
import { getBoost } from '@/services/loudness';
import { isValidVidId, getSavedSong, waitForSave } from '@/services/ytdlp';

// how much louder a quiet song should be
export async function GET(req) {
    const user = await checkUser();
    if (!user) return Response.json({ error: 'You must be logged in' }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const vidId = searchParams.get('id');
    if (!isValidVidId(vidId)) return Response.json({ error: 'Invalid video ID' }, { status: 400 });

    // a new song can only be measured when its fully saved
    await waitForSave(vidId, req.signal);

    const song = getSavedSong(vidId);
    if (!song || req.signal.aborted) return Response.json({ boost: 0 });

    return Response.json({ boost: await getBoost(vidId, song.filePath) });
}
