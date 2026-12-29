import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// small choices that stay after a refresh, saved in the browser
const useSettingsStore = create(persist((set) => ({
    volume: 1, // 0 to 1
    sidebarOpen: true,
    queueOpen: false,

    setVolume: (volume) => set({ volume }),
    toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
    toggleQueue: () => set((state) => ({ queueOpen: !state.queueOpen })),
}), {
    name: 'potify-settings',
    skipHydration: true, // loaded in Settings.js, or the server and browser html dont match
}));

export default useSettingsStore;
