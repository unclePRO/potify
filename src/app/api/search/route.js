import { checkUser } from '@/lib/checkUser';
import { searchSongs } from '@/services/search';

export async function GET(req) {
    const user = await checkUser();
    if (!user) return Response.json({ error: 'You must be logged in to search' }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const songName = searchParams.get('q');

    if (!songName) return Response.json({ error: 'Missing song name' }, { status: 400 });

    try {
        return Response.json(await searchSongs(songName));
    } catch (error) {
        console.error("API search Error:", error);
        return Response.json({ error: 'Failed to fetch search results' }, { status: 500 });
    }
}
