import { create } from 'zustand';

let messageTimer;

const usePlayerStore = create((set, get) => ({
    currentSong: null,
    songIndex: -1,
    isPlaying: false,
    queue: [],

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

    playSong: (song) => set((state) => {
        if (state.currentSong?.vidId === song.vidId) {
            return { isPlaying: true };
        }

        // already in queue: jump to it, dont move it
        const oldIndex = state.queue.findIndex((s) => s.vidId === song.vidId);
        if (oldIndex !== -1) {
            return {
                songIndex: oldIndex,
                currentSong: state.queue[oldIndex],
                isPlaying: true,
            }
        }

        // new song: put it right after the current one, rest of the queue stays
        let newIndex = state.songIndex + 1;
        let newQueue = [
            ...state.queue.slice(0, newIndex),
            song,
            ...state.queue.slice(newIndex),
        ];

        // max 500 songs, keep the last 100 played ones
        if (newQueue.length > 500) {
            const start = Math.max(0, newIndex - 100);
            newQueue = newQueue.slice(start, start + 500);
            newIndex = newIndex - start;
        }

        return { 
            queue: newQueue, 
            songIndex: newIndex,
            currentSong: song, 
            isPlaying: true 
        }
    }),

    playNext: () => set((state) => {
        const currQueue = state.queue;
        const currIndex = state.songIndex;
        const nextSong = currQueue[currIndex + 1];

        if(!nextSong) {
            usePlayerStore.setState({ isPlaying: false });
            // add related songs!!!! here later
            // temp suggestion
            const suggestions = [
                {
                    "vidId": "M2cckDmNLMI",
                    "title": "米津玄師 Kenshi Yonezu - KICKBACK",
                    "artist": "Kenshi Yonezu  米津玄師",
                    "duration": "3:48",
                    "coverArt": "https://i.ytimg.com/vi/M2cckDmNLMI/hq720.jpg"
                }
            ];
            const uniqueSuggestions = suggestions.filter((suggestedSong) => {
                const isDuplicate = currQueue.find((existingSong) => existingSong.vidId === suggestedSong.vidId);

                if (isDuplicate) return false;
                else return true;
            });
            const newQueue = [...currQueue, ...uniqueSuggestions];
            const newNextSong = newQueue[currIndex + 1];

            if (!newNextSong) {
                return { isPlaying: false };
            }

            return { 
                queue: newQueue,
                songIndex: currIndex + 1,
                currentSong: newNextSong,
                isPlaying: true,
            }
        }

        return {
            songIndex: currIndex + 1,
            currentSong: nextSong,
            isPlaying: true,
        }
    }),

    playPrev: () => set((state) => {
        usePlayerStore.setState({ isPlaying: false });

        const currQueue = state.queue;
        const index = state.songIndex;
        const newIndex = index - 1

        if (newIndex >= 0) {
            return {
                currentSong: currQueue[newIndex],
                songIndex: newIndex,
                isPlaying: true,
            }
        }
        return {
            isPlaying: true
        }
    }),

    // plays a whole list, starting from the song at index
    setQueue: (songList, index = 0) => set(() => {
        if (!songList[index]) return {};

        return {
            queue: songList,
            songIndex: index,
            currentSong: songList[index],
            isPlaying: true,
        }
    }),

    addToQueue: (song) => set((state) => {
        const newQueue = [...state.queue, song];
        return {
            queue: newQueue,
        }
    }),

    playFromQueue: (index) => set((state) => {
        if (!state.queue[index]) return {};
        return {
            songIndex: index,
            currentSong: state.queue[index],
            isPlaying: true,
        }
    }),

    // only for songs after the current one
    removeFromQueue: (index) => set((state) => {
        if (index <= state.songIndex) return {};
        return { queue: state.queue.filter((song, i) => i !== index) }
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