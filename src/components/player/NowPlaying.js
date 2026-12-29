'use client'
import React, { useState } from 'react'
import usePlayerStore from '@/store/usePlayerStore';
import useSettingsStore from '@/store/useSettingsStore';
import Cover from '../ui/Cover';
import Icon from '../ui/Icon';
import LikeButton from '../ui/LikeButton';
import PlayButton from '../ui/PlayButton';
import QueueList from '../ui/QueueList';
import { formatTime } from '@/lib/time';
import ProgressBar from './ProgressBar';
import { LoopButton, ShuffleButton } from './ShuffleLoop';

const iconButton = 'w-11 h-11 grid place-items-center rounded-lg transition active:scale-90';

// big view of the song: full screen on phone, over the page on desktop
const NowPlaying = ({ song, currentTime, duration, onSeek, dragTime, onDrag }) => {
  const { sidebarOpen, queueOpen } = useSettingsStore();
  const { setPanelOpen, playNext, playPrev } = usePlayerStore.getState();
  const [showQueue, setShowQueue] = useState(false); // phone only, desktop has its own panel

  // desktop: fits between the sidebar and the queue
  const place = `md:top-18 md:bottom-16 ${sidebarOpen ? 'md:left-62' : 'md:left-18.5'} ${queueOpen ? 'md:right-91' : 'md:right-0'}`;

  return (
    <section aria-label='Now playing' className={`fixed inset-0 z-30 ${place} flex flex-col overflow-y-auto bg-potify-void px-6 pt-3 pb-6 md:px-8 md:pt-1`}>
      <div className='shrink-0 flex items-center justify-between -mx-2.5 md:mx-0'>
        <button onClick={() => setPanelOpen(false)} aria-label='Close now playing' title='Close' className={iconButton}>
          <Icon name='down' size={25}/>
        </button>
        {showQueue && <h2 className='md:hidden font-title font-bold text-lg'>Up next</h2>}
        <span className='w-11'></span>
      </div>

      {showQueue ? (
        <div className='md:hidden flex-1 min-h-0 overflow-y-auto pt-2'>
          <QueueList/>
        </div>
      ) : (
        <div className='flex-1 md:min-h-0 flex flex-col justify-evenly gap-4 md:flex-row md:items-center md:justify-center md:gap-12'>
          <Cover
            src={song.coverArt}
            alt={`Cover of ${song.title}`}
            size={960}
            priority
            className='self-center w-full max-w-[min(100%,45vh)] max-md:[@media(max-height:700px)]:max-w-[32vh] md:w-auto md:flex-1 md:max-w-[min(480px,60vh)] md:min-w-0 aspect-square rounded-xl md:rounded-2xl'
          />

          <div className='flex items-center md:block md:flex-1 min-w-0 md:max-w-md'>
            <div className='flex-1 min-w-0'>
              <h1 className='font-title font-extrabold text-[27px] md:text-5xl leading-tight line-clamp-2 md:line-clamp-3 text-balance'>{song.title}</h1>
              <p className='mt-1 md:mt-3 truncate md:text-xl text-potify-muted'>{song.artist}</p>
            </div>
            <LikeButton song={song} size={25} className='-mr-2.5 md:mt-4 md:-ml-2.5'/>
          </div>

          <div className='md:hidden'>
            <ProgressBar currentTime={currentTime} duration={duration} onSeek={onSeek} onDrag={onDrag}/>
            <div className='flex justify-between mt-3 text-[13px] text-potify-muted tabular-nums'>
              <span>{formatTime(dragTime ?? currentTime)}</span>
              <span>{formatTime(duration)}</span>
            </div>
          </div>

          <div className='md:hidden flex items-center justify-between -mx-2.5'>
            <ShuffleButton/>
            <button onClick={playPrev} aria-label='Previous song' className={iconButton}><Icon name='prev' size={26}/></button>
            <PlayButton size={26} className='w-14.5 h-14.5 rounded-xl bg-potify-crimson text-white'/>
            <button onClick={playNext} aria-label='Next song' className={iconButton}><Icon name='next' size={26}/></button>
            <LoopButton/>
          </div>
        </div>
      )}

      <button
        onClick={() => setShowQueue(!showQueue)}
        className='md:hidden shrink-0 self-end h-11 -mr-3 px-3 flex items-center gap-2 rounded-lg text-sm font-semibold text-potify-muted'
      >
        <Icon name={showQueue ? 'down' : 'queue'} size={19}/>
        {showQueue ? 'Back to song' : 'Queue'}
      </button>
    </section>
  )
}

export default NowPlaying
