'use client'
import React from 'react'
import usePlayerStore from '@/store/usePlayerStore'
import Cover from './Cover';
import Icon from './Icon';

const SongCard = ({ song, onPlay }) => {
  const playSong = usePlayerStore((state) => state.playSong);

  return (
    <button
      onClick={() => onPlay ? onPlay() : playSong(song)}
      className='group w-34 md:w-full shrink-0 min-w-0 text-left'
    >
      <div className='relative mb-2'>
        <Cover src={song.coverArt} size={300} className='w-full aspect-square rounded-lg'/>
        <span className='absolute right-2 bottom-2 w-10 h-10 grid place-items-center rounded-lg bg-potify-text text-potify-void opacity-0 transition group-hover:opacity-100'>
          <Icon name='play' size={18}/>
        </span>
      </div>
      <p className='truncate text-[15px] font-semibold'>{song.title}</p>
      <p className='truncate text-[13px] text-potify-muted'>{song.artist}</p>
    </button>
  )
}

export default SongCard
