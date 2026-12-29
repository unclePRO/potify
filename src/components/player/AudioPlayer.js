'use client';
import React, { useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation';
import { useSession } from 'next-auth/react';
import usePlayerStore from '@/store/usePlayerStore';
import useSettingsStore from '@/store/useSettingsStore';
import { formatTime } from '@/lib/time';
import Cover from '../ui/Cover';
import Icon from '../ui/Icon';
import LikeButton from '../ui/LikeButton';
import PlayButton from '../ui/PlayButton';
import NowPlaying from './NowPlaying';
import VolumeControl from './VolumeControl';

const iconButton = 'w-11 h-11 grid place-items-center rounded-lg transition active:scale-90';

// round cover that spins while the song plays, like a record
const Disc = ({ song, isPlaying, className }) => (
  <span className={`relative shrink-0 block rounded-full overflow-hidden animate-disc ${isPlaying ? '' : '[animation-play-state:paused]'} ${className}`}>
    <Cover src={song.coverArt} size={108} className='w-full h-full'/>
    <span className='absolute inset-0 m-auto w-2.5 h-2.5 rounded-full bg-potify-void'></span>
  </span>
)

const AudioPlayer = () => {
  const { data: session } = useSession();
  const pathname = usePathname();
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const { currentSong, isPlaying, playNext, playPrev, panelOpen, setPanelOpen, showMessage } = usePlayerStore();
  const { volume, queueOpen, toggleQueue } = useSettingsStore();

  const audioRef = useRef(null);
  useEffect(() => {
    if (!audioRef.current) return;

    if (isPlaying) {
      if (audioRef.current.error) audioRef.current.load(); // try again after a failed song
      audioRef.current.play().catch(() => {
      });
    } else {
      audioRef.current.pause();
    }
  }, [isPlaying, currentSong]);

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume;
  }, [volume, currentSong]);

  // going to another page closes the big view
  useEffect(() => {
    setPanelOpen(false);
  }, [pathname, setPanelOpen]);

  if (!currentSong) return null;

  const handleScrub = (e) => {
    const newTime = Number(e.target.value);
    if (audioRef.current) {
      audioRef.current.currentTime = newTime;
    }
    setCurrentTime(newTime);
  };

  // song could not load, so stop instead of showing "playing" with no sound
  const handleError = () => {
    usePlayerStore.setState({ isPlaying: false });
    showMessage(session ? "Couldn't play this song. Press play to try again." : 'Log in to play songs.');
  };

  const progress = `${duration > 0 ? (currentTime / duration) * 100 : 0}%`;

  return (
    <footer className='shrink-0'>

      <audio
        ref={audioRef}
        src={`/api/stream?id=${currentSong.vidId}`}
        onError={handleError}
        onLoadStart={() => { setCurrentTime(0); setDuration(0); }}
        onEnded={() => playNext()}
        onTimeUpdate={() => setCurrentTime(audioRef.current.currentTime)}
        onDurationChange={() => setDuration(isFinite(audioRef.current.duration) ? audioRef.current.duration : 0)}
      />

      {panelOpen && (
        <NowPlaying song={currentSong} currentTime={currentTime} duration={duration} onScrub={handleScrub}/>
      )}

      {/* ###### DESKTOP AUDIO PLAYER ###### */}
      {/* the whole bar is the progress bar, click or drag any empty part to seek */}
      <div className='hidden md:block relative h-18 bg-potify-surface'>
        <div className='absolute inset-y-0 left-0 bg-potify-playing border-r-3 border-potify-text' style={{ width: progress }}></div>
        <input
          type='range'
          min={0}
          max={duration || 1}
          step='any'
          value={currentTime}
          onChange={handleScrub}
          disabled={!duration}
          aria-label='Seek'
          aria-valuetext={formatTime(currentTime)}
          className='peer absolute inset-0 w-full h-full opacity-0 cursor-ew-resize disabled:cursor-default'
        />

        <div className='relative h-full px-5 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-6 pointer-events-none [&_button]:pointer-events-auto [&_input]:pointer-events-auto peer-focus-visible:outline-2 -outline-offset-4'>
          {/* LEFT PART */}
          <div className='min-w-0 flex items-center gap-3.5'>
            <button onClick={() => setPanelOpen(!panelOpen)} aria-label='Open now playing' title='Now playing' className='rounded-full'>
              <Disc song={currentSong} isPlaying={isPlaying} className='w-13.5 h-13.5'/>
            </button>
            <div className='min-w-0'>
              <h2 className='truncate font-title font-bold text-[17px]'>{currentSong.title}</h2>
              <p className='truncate text-sm text-potify-text/80'>{currentSong.artist}</p>
            </div>
            <LikeButton song={currentSong} onPlaying/>
          </div>

          {/* MIDDLE PART */}
          <div className='flex items-center gap-2'>
            <button onClick={playPrev} aria-label='Previous song' title='Previous' className={iconButton}><Icon name='prev' size={23}/></button>
            <PlayButton className='w-12 h-12 rounded-lg bg-potify-text text-potify-void'/>
            <button onClick={playNext} aria-label='Next song' title='Next' className={iconButton}><Icon name='next' size={23}/></button>
          </div>

          {/* RIGHT PART */}
          <div className='flex items-center justify-end gap-2'>
            <span className='mr-1 text-sm text-potify-text/80 tabular-nums whitespace-nowrap'>{formatTime(currentTime)} / {formatTime(duration)}</span>
            <button onClick={toggleQueue} aria-label='Queue' title='Queue' aria-pressed={queueOpen} className={`${iconButton} ${queueOpen ? 'bg-potify-hover' : ''}`}><Icon name='queue'/></button>
            <VolumeControl/>
          </div>
        </div>
      </div>

      {/* ###### MOBILE AUDIO PLAYER ###### */}
      <div className='md:hidden relative h-15.5 mx-2 mb-1 pl-2 pr-2.5 flex items-center rounded-xl overflow-hidden bg-potify-surface'>
        <div className='absolute inset-y-0 left-0 bg-potify-playing' style={{ width: progress }}></div>
        <button onClick={() => setPanelOpen(true)} aria-label={`Open now playing: ${currentSong.title}`} className='relative flex-1 min-w-0 flex items-center gap-3 text-left'>
          <Disc song={currentSong} isPlaying={isPlaying} className='w-11.5 h-11.5'/>
          <span className='min-w-0'>
            <span className='block truncate text-[15px] font-semibold'>{currentSong.title}</span>
            <span className='block truncate text-[13px] text-potify-text/80'>{currentSong.artist}</span>
          </span>
        </button>
        <LikeButton song={currentSong} onPlaying className='relative'/>
        <PlayButton size={20} className='relative ml-1 w-11 h-11 rounded-lg bg-potify-text text-potify-void'/>
      </div>
    </footer>
  )
}

export default AudioPlayer
