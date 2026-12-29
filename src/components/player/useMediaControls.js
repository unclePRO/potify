import { useEffect } from 'react'
import usePlayerStore from '@/store/usePlayerStore';

// lock screen, headphone buttons, media keys and the space key
export function useMediaControls(audioRef, currentSong, isPlaying, duration) {
  // name and cover on the lock screen
  useEffect(() => {
    if (!('mediaSession' in navigator) || !currentSong) return;

    navigator.mediaSession.metadata = new MediaMetadata({
      title: currentSong.title,
      artist: currentSong.artist,
      artwork: [{ src: new URL(currentSong.coverArt || '/song-cover.png', location.href).href }],
    });
  }, [currentSong]);

  useEffect(() => {
    if ('mediaSession' in navigator) navigator.mediaSession.playbackState = isPlaying ? 'playing' : 'paused';
  }, [isPlaying]);

  useEffect(() => {
    if (!('mediaSession' in navigator)) return;
    const { playNext, playPrev } = usePlayerStore.getState();

    const actions = {
      play: () => usePlayerStore.setState({ isPlaying: true }),
      pause: () => usePlayerStore.setState({ isPlaying: false }),
      nexttrack: playNext,
      previoustrack: playPrev,
      seekto: (e) => { if (audioRef.current) audioRef.current.currentTime = e.seekTime; },
    };

    for (const [name, action] of Object.entries(actions)) {
      try {
        navigator.mediaSession.setActionHandler(name, action);
      } catch {
        // older browsers dont know every action
      }
    }
  }, [audioRef]);

  // the time bar on the lock screen
  useEffect(() => {
    const audio = audioRef.current;
    if (!('mediaSession' in navigator) || !audio || !duration) return;

    const update = () => {
      navigator.mediaSession.setPositionState?.({ duration, position: Math.min(audio.currentTime, duration) });
    };
    update();
    audio.addEventListener('seeked', update);
    audio.addEventListener('playing', update);
    return () => {
      audio.removeEventListener('seeked', update);
      audio.removeEventListener('playing', update);
    };
  }, [audioRef, currentSong, duration]);

  // space plays and pauses
  useEffect(() => {
    // people who move with tab need space to press the button they are on
    let usesTab = false;

    const onPointer = () => { usesTab = false; };
    const onKey = (e) => {
      if (e.key === 'Tab') usesTab = true;
      if (e.key !== ' ' || e.repeat || e.ctrlKey || e.altKey || e.metaKey) return;

      const isTyping = e.target.matches('input:not([type=range]), textarea, select, [contenteditable]');
      const isButton = e.target.closest('button, a');
      if (isTyping || (isButton && usesTab)) return;

      const { currentSong, togglePlay } = usePlayerStore.getState();
      if (!currentSong) return;
      e.preventDefault();
      if (isButton) e.target.blur(); // or the browser presses it when you let go of space
      togglePlay();
    };

    window.addEventListener('pointerdown', onPointer);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('pointerdown', onPointer);
      window.removeEventListener('keydown', onKey);
    };
  }, []);
}
