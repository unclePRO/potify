import ytSearch from 'yt-search';

// words that make a result junk, unless you searched for them yourself
// live versions only, so songs like "Alive" or "Live Forever" stay
const junk = [
    { word: 'karaoke', pattern: /karaoke/ },
    { word: '1 hour', pattern: /\b1 hour\b/ },
    { word: 'live', pattern: /[([|-]\s*live\b|\blive (at|from|in|performance|session|version|concert)\b/ },
];

export async function searchSongs(songName) {
    const searchResults = await ytSearch(songName);
    const videos = searchResults.videos || [];
    const query = songName.toLowerCase();

    const pureSongs = videos.filter((song) => {
        const title = (song.title || '').toLowerCase();
        const durationSeconds = song.seconds || 0;

        // remove if longer than 20 minutes (1200 seconds)
        if (durationSeconds > 1200) return false;

        // remove if title contains junk
        return !junk.some(({ word, pattern }) => pattern.test(title) && !query.includes(word));
    });

    return pureSongs.slice(0, 10).map((song) => {
        return {
            vidId: song.videoId,
            title: song.title,
            artist: song.author?.name || "Unknown Artist",
            duration: song.timestamp || "0:00",
            coverArt: song.thumbnail || '/song-cover.png'
        };
    });
}
