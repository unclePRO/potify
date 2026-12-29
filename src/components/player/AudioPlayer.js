'use client';
import React, { useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation';
import usePlayerStore, { getNextSong } from '@/store/usePlayerStore';
import useSettingsStore from '@/store/useSettingsStore';
import { setBoost } from '@/lib/boost';
import { formatTime } from '@/lib/time';
import Cover from '../ui/Cover';
import Icon from '../ui/Icon';
import LikeButton from '../ui/LikeButton';
import PlayButton from '../ui/PlayButton';
import NowPlaying from './NowPlaying';
import ProgressBar from './ProgressBar';
import { LoopButton, ShuffleButton } from './ShuffleLoop';
import { useMediaControls } from './useMediaControls';
import VolumeControl from './VolumeControl';

const iconButton = 'w-11 h-11 grid place-items-center rounded-lg transition active:scale-90';
const MAX_SKIPS = 5; // songs in a row that are gone from youtube, then stop

const getStreamUrl = (song) => `/api/stream?id=${song.vidId}`;

// round cover that spins while the song plays, like a record
const Disc = ({ song, isSpinning, className }) => (
  <span className={`relative shrink-0 block rounded-full overflow-hidden animate-disc ${isSpinning ? '' : '[animation-play-state:paused]'} ${className}`}>
    <Cover src={song.coverArt} size={108} className='w-full h-full'/>
    <span className='absolute inset-0 m-auto w-2.5 h-2.5 rounded-full bg-potify-void'></span>
  </span>
)

const AudioPlayer = () => {
  const pathname = usePathname();
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [dragTime, setDragTime] = useState(null);

  const { currentSong, isPlaying, isLoading, startCount, loop, playNext, playPrev, panelOpen, setPanelOpen, showMessage } = usePlayerStore();
  const { volume, queueOpen, toggleQueue } = useSettingsStore();

  const audioRef = useRef(null);
  const skips = useRef(0);
  const preparedSong = useRef(null);

  useMediaControls(audioRef, currentSong, isPlaying, duration);

  // the same song started again, so go back to the beginning
  useEffect(() => {
    if (audioRef.current?.currentTime > 0) audioRef.current.currentTime = 0;
  }, [startCount]);

  useEffect(() => {
    if (!audioRef.current) return;

    if (isPlaying) {
      if (audioRef.current.error) audioRef.current.load(); // try again after a failed song
      audioRef.current.play().catch(() => {
      });
    } else {
      audioRef.current.pause();
    }
  }, [isPlaying, currentSong, startCount]);

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume;
  }, [volume, currentSong]);

  // make quiet songs louder
  useEffect(() => {
    if (!currentSong) return;
    const audio = audioRef.current;
    const stop = new AbortController();
    setBoost(audio, 0);

    fetch(`/api/boost?id=${currentSong.vidId}`, { signal: stop.signal })
      .then((res) => res.json())
      .then(({ boost }) => {
        // slowly if the song is already going, so you dont hear a jump
        if (boost) setBoost(audio, boost, audio.currentTime > 1 ? 3 : 0);
      })
      .catch(() => {});

    return () => stop.abort();
  }, [currentSong]);

  // going to another page closes the big view
  useEffect(() => {
    setPanelOpen(false);
  }, [pathname, setPanelOpen]);

  if (!currentSong) return null;

  const handleSeek = (newTime) => {
    if (audioRef.current) audioRef.current.currentTime = newTime;
    setCurrentTime(newTime);
  };

  // when the song is playing well, download the next one so there is no waiting
  const prepareNext = () => {
    const next = getNextSong(usePlayerStore.getState());
    if (!next || preparedSong.current === next.vidId) return;
    preparedSong.current = next.vidId;
    fetch(getStreamUrl(next), { headers: { Range: 'bytes=0-1' } })
      .then(() => fetch(`/api/boost?id=${next.vidId}`))
      .catch(() => {});
  };

  const handleTimeUpdate = () => {
    const time = audioRef.current.currentTime;
    setCurrentTime(time);
    if (time > 15) prepareNext();
  };

  const handleEnded = () => {
    if (loop === 'one') {
      audioRef.current.currentTime = 0;
      audioRef.current.play().catch(() => {});
    } else {
      playNext();
    }
  };

  // headphones pulled out, a phone call, or another app: keep our button right
  const handlePause = () => {
    const audio = audioRef.current;
    if (!audio.ended && !audio.error && isPlaying) usePlayerStore.setState({ isPlaying: false });
  };

  const handlePlaying = () => {
    skips.current = 0;
    usePlayerStore.setState({ isPlaying: true, isLoading: false });
  };

  // song could not load: skip it if youtube doesnt have it anymore, or stop
  const handleError = async () => {
    const song = currentSong;
    usePlayerStore.setState({ isLoading: false });

    // the audio tag doesnt say why, so ask the server
    const stop = new AbortController();
    const res = await fetch(getStreamUrl(song), { headers: { Range: 'bytes=0-1' }, signal: stop.signal }).catch(() => null);
    const isError = res && !res.ok;
    const { isGone } = isError ? await res.json().catch(() => ({})) : {};
    stop.abort();

    if (usePlayerStore.getState().currentSong !== song) return; // you already picked another one

    if (isGone && skips.current < MAX_SKIPS) {
      skips.current++;
      showMessage(`Skipped “${song.title}”, YouTube doesn't have it anymore.`);
      playNext();
      return;
    }

    usePlayerStore.setState({ isPlaying: false });
    showMessage(res?.status === 401 ? 'Log in to play songs.'
      : isGone ? "YouTube doesn't have these songs anymore."
      : "Couldn't play this song. Press play to try again.");
  };

  const progress = `${duration > 0 ? (currentTime / duration) * 100 : 0}%`;
  const isSpinning = isPlaying && !isLoading;

  return (
    <footer className='shrink-0'>

      <audio
        ref={audioRef}
        src={getStreamUrl(currentSong)}
        onError={handleError}
        onLoadStart={() => { setCurrentTime(0); setDuration(0); usePlayerStore.setState({ isLoading: true }); }}
        onWaiting={() => usePlayerStore.setState({ isLoading: true })}
        onCanPlay={() => usePlayerStore.setState({ isLoading: false })}
        onPlaying={handlePlaying}
        onPause={handlePause}
        onEnded={handleEnded}
        onTimeUpdate={handleTimeUpdate}
        onDurationChange={() => setDuration(isFinite(audioRef.current.duration) ? audioRef.current.duration : 0)}
      />

      {panelOpen && (
        <NowPlaying song={currentSong} currentTime={currentTime} duration={duration} onSeek={handleSeek} dragTime={dragTime} onDrag={setDragTime}/>
      )}

      {/* ###### DESKTOP AUDIO PLAYER ###### */}
      <div className='hidden md:block relative h-16 bg-potify-surface'>
        <ProgressBar currentTime={currentTime} duration={duration} onSeek={handleSeek} onDrag={setDragTime} className='slider-line absolute inset-x-0 -top-2 z-40'/>

        <div className='h-full px-5 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-6'>
          {/* LEFT PART */}
          <div className='min-w-0 flex items-center gap-3.5'>
            <button onClick={() => setPanelOpen(!panelOpen)} aria-label='Open now playing' title='Now playing' className='rounded-full'>
              <Disc song={currentSong} isSpinning={isSpinning} className='w-11.5 h-11.5'/>
            </button>
            <div className='min-w-0'>
              <h2 className='truncate font-title font-bold leading-tight'>{currentSong.title}</h2>
              <p className='truncate text-[13px] text-potify-muted'>{currentSong.artist}</p>
            </div>
            <LikeButton song={currentSong}/>
          </div>

          {/* MIDDLE PART */}
          <div className='flex items-center gap-1.5'>
            <ShuffleButton/>
            <button onClick={playPrev} aria-label='Previous song' title='Previous' className={iconButton}><Icon name='prev' size={22}/></button>
            <PlayButton size={20} className='w-11 h-11 mx-0.5 rounded-lg bg-potify-text text-potify-void'/>
            <button onClick={playNext} aria-label='Next song' title='Next' className={iconButton}><Icon name='next' size={22}/></button>
            <LoopButton/>
          </div>

          {/* RIGHT PART */}
          <div className='flex items-center justify-end gap-1.5'>
            <span className='hidden lg:block mr-1.5 text-sm text-potify-muted tabular-nums whitespace-nowrap'>{formatTime(dragTime ?? currentTime)} / {formatTime(duration)}</span>
            <button onClick={toggleQueue} aria-label='Queue' title='Queue' aria-pressed={queueOpen} className={`${iconButton} ${queueOpen ? 'bg-potify-hover' : ''}`}><Icon name='queue'/></button>
            <VolumeControl/>
          </div>
        </div>
      </div>

      {/* ###### MOBILE AUDIO PLAYER ###### */}
      <div className='md:hidden relative h-15.5 mx-2 mb-1 pl-2 pr-2.5 flex items-center rounded-xl overflow-hidden bg-potify-surface'>
        <div className='absolute inset-y-0 left-0 bg-potify-playing' style={{ width: progress }}></div>
        <button onClick={() => setPanelOpen(true)} aria-label={`Open now playing: ${currentSong.title}`} className='relative flex-1 min-w-0 flex items-center gap-3 text-left'>
          <Disc song={currentSong} isSpinning={isSpinning} className='w-11.5 h-11.5'/>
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
