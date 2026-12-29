import { create } from 'zustand';
import { shuffle } from '@/lib/shuffle';

let messageTimer;

const MAX_QUEUE = 500;

const suggestions = [
    {
        "vidId": "M2cckDmNLMI",
        "title": "米津玄師 Kenshi Yonezu - KICKBACK",
        "artist": "Kenshi Yonezu  米津玄師",
        "duration": "3:48",
        "coverArt": "https://i.ytimg.com/vi/M2cckDmNLMI/hq720.jpg"
    }
];

// every way of starting a song goes through here
function start(state, changes) {
    return { fromAdded: false, ...changes, isPlaying: true, startCount: state.startCount + 1 };
}

function insertAfter(list, afterSong, song) {
    const index = list.indexOf(afterSong) + 1;
    return [...list.slice(0, index), song, ...list.slice(index)];
}

// the song playNext would play, so it can be downloaded early
export function getNextSong(state) {
    if (state.added.length > 0) return state.added[0];
    if (state.queue[state.songIndex + 1]) return state.queue[state.songIndex + 1];
    return state.loop === 'all' ? state.queue[0] : null;
}

const usePlayerStore = create((set, get) => ({
    currentSong: null,
    isPlaying: false,
    isLoading: false,  // waiting for sound
    startCount: 0,     // goes up every time a song starts, even the same song again

    queue: [],         // the list thats playing
    songIndex: -1,     // where we are in it
    unshuffled: [],    // same list in its real order, for when shuffle is turned off
    added: [],         // songs you added by hand, these play first
    fromAdded: false,  // current song came from there

    shuffle: false,
    loop: 'off',       // off, all or one

    // big now playing view
    panelOpen: false,
    setPanelOpen: (panelOpen) => set({ panelOpen }),

    // small message on top of the screen
    message: '',
    showMessage: (message) => {
        clearTimeout(messageTimer);
        set({ message });
        messageTimer = setTimeout(() => set({ message: '' }), 3000);
    },

    togglePlay: () => set((state) => ({ isPlaying: !state.isPlaying})),

    // one song from a card, the rest of the queue stays
    playSong: (song) => set((state) => {
        if (state.currentSong?.vidId === song.vidId) {
            return { isPlaying: true };
        }

        // already in queue: jump to it, dont move it
        const oldIndex = state.queue.findIndex((s) => s.vidId === song.vidId);
        if (oldIndex !== -1) return start(state, { songIndex: oldIndex, currentSong: state.queue[oldIndex] });

        // new song: put it right after the current one
        let newIndex = state.songIndex + 1;
        let newQueue = insertAfter(state.queue, state.queue[state.songIndex], song);

        // max 500 songs, keep the last 100 played ones
        if (newQueue.length > MAX_QUEUE) {
            const from = Math.max(0, newIndex - 100);
            newQueue = newQueue.slice(from, from + MAX_QUEUE);
            newIndex = newIndex - from;
        }

        const kept = new Set(newQueue);
        const unshuffled = insertAfter(state.unshuffled, state.queue[state.songIndex], song).filter((s) => kept.has(s));

        return start(state, { queue: newQueue, unshuffled, songIndex: newIndex, currentSong: song });
    }),

    // plays a whole list from the song at index, songs you added by hand stay
    setQueue: (songList, index = 0) => set((state) => {
        const song = songList[index];
        if (!song) return {};

        // with shuffle on, your song plays first and the rest is mixed
        const queue = state.shuffle ? [song, ...shuffle(songList.filter((s) => s !== song))] : songList;
        return start(state, {
            queue,
            unshuffled: songList,
            songIndex: state.shuffle ? 0 : index,
            currentSong: song,
        });
    }),

    playAll: (songList) => {
        set({ shuffle: false });
        get().setQueue(songList);
    },

    playShuffled: (songList) => {
        set({ shuffle: true });
        get().setQueue(songList, Math.floor(Math.random() * songList.length));
    },

    playNext: () => set((state) => {
        // songs you added by hand first
        if (state.added.length > 0) {
            const [song, ...added] = state.added;
            return start(state, { added, currentSong: song, fromAdded: true });
        }

        const next = state.queue[state.songIndex + 1];
        if (next) return start(state, { songIndex: state.songIndex + 1, currentSong: next });

        // end of the list
        if (state.loop === 'all' && state.queue.length > 0) {
            return start(state, { songIndex: 0, currentSong: state.queue[0] });
        }

        // add related songs!!!! here later
        // temp suggestion
        const suggestion = suggestions.find((s) => !state.queue.some((song) => song.vidId === s.vidId));
        if (!suggestion) return { isPlaying: false };

        return start(state, {
            queue: [...state.queue, suggestion],
            unshuffled: [...state.unshuffled, suggestion],
            songIndex: state.queue.length,
            currentSong: suggestion,
        });
    }),

    playPrev: () => set((state) => {
        // after a song you added, go back to where the list was
        const index = state.fromAdded ? state.songIndex : state.songIndex - 1;

        if (state.queue[index]) return start(state, { songIndex: index, currentSong: state.queue[index] });
        if (state.loop === 'all' && state.queue.length > 0) {
            const last = state.queue.length - 1;
            return start(state, { songIndex: last, currentSong: state.queue[last] });
        }
        return start(state, {}); // first song: start it again
    }),

    toggleShuffle: () => set((state) => {
        const listSong = state.queue[state.songIndex];

        if (state.shuffle) {
            return {
                shuffle: false,
                queue: state.unshuffled,
                songIndex: state.unshuffled.indexOf(listSong),
            };
        }

        const played = state.queue.slice(0, state.songIndex + 1);
        const upcoming = state.queue.slice(state.songIndex + 1);
        return { shuffle: true, queue: [...played, ...shuffle(upcoming)] };
    }),

    // off -> all -> one -> off
    toggleLoop: () => set((state) => ({ loop: { off: 'all', all: 'one', one: 'off' }[state.loop] })),

    addToQueue: (song) => {
        // nothing is playing: just play it
        if (!get().currentSong) return get().playSong(song);

        set((state) => ({ added: [...state.added, { ...song }] }));
        get().showMessage('Added to queue');
    },

    playFromAdded: (index) => set((state) => {
        if (!state.added[index]) return {};
        return start(state, { added: state.added.slice(index + 1), currentSong: state.added[index], fromAdded: true });
    }),

    removeFromAdded: (index) => set((state) => ({ added: state.added.filter((song, i) => i !== index) })),

    playFromQueue: (index) => set((state) => {
        if (!state.queue[index]) return {};
        return start(state, { songIndex: index, currentSong: state.queue[index] });
    }),

    // only for songs after the current one
    removeFromQueue: (index) => set((state) => {
        if (index <= state.songIndex) return {};
        const song = state.queue[index];
        return {
            queue: state.queue.filter((s, i) => i !== index),
            unshuffled: state.unshuffled.filter((s) => s !== song),
        }
    }),

    likedSongs: {},
    likesLoaded: false,
    toggleLike: async (song) => {
        const res = await fetch('/api/like', {
            method: 'POST',
            headers: {
                'Content-type': 'application/json',
            },
            body: JSON.stringify({
                vidId: song.vidId,
                title: song.title,
                artist: song.artist,
                coverArt: song.coverArt,
                duration: song.duration,
            })
        }).catch(() => null);

        if (!res?.ok) {
            get().showMessage(res?.status === 401 ? 'Log in to save songs.' : "Couldn't save this song. Try again.");
            return;
        }
        const data = await res.json();

        if(data.action === "added") {
            set(state => {
                const newDict = { ...state.likedSongs };
                newDict[song.vidId] = song;
                return { likedSongs: newDict };
            })
        } else if (data.action === "removed") {
            set(state => {
                const newDict = { ...state.likedSongs };
                delete newDict[song.vidId];
                return { likedSongs: newDict };
            })
        }
    },
    fetchSongs: async () => {
        try {
            const res = await fetch('/api/like');
            if (!res.ok) throw new Error(res.status);
            const data = await res.json();


            const dict = {};
            data.forEach(song => {
                dict[song.vidId] = song;
            });

            set({ likedSongs: dict, likesLoaded: true })
        } catch (error) {
            console.log(`Error while fetchSongs: ${error}`);
        }
    }
}));

export default usePlayerStore;