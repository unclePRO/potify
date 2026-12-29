// 125 -> "2:05"
export function formatTime(timeInSeconds) {
    if (isNaN(timeInSeconds) || !isFinite(timeInSeconds)) return "0:00";
    const minutes = Math.floor(timeInSeconds / 60);
    const seconds = Math.floor(timeInSeconds % 60);
    return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
}

// total length of a list -> "29 min" or "2 hr 5 min"
export function getListLength(songs) {
    const seconds = songs.reduce((total, song) => {
        const parts = String(song.duration || '0').split(':').map(Number);
        const songSeconds = parts.reduce((sum, part) => sum * 60 + (part || 0), 0);
        return total + songSeconds;
    }, 0);

    const minutes = Math.round(seconds / 60);
    if (minutes < 60) return `${minutes} min`;
    return `${Math.floor(minutes / 60)} hr ${minutes % 60} min`;
}
