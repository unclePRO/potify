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
      <div className='relative mb-2 rounded-lg overflow-hidden bg-black'>
        <Cover src={song.coverArt} size={300} className='w-full aspect-square transition duration-300 group-hover:opacity-40'/>
        <span className='absolute inset-0 grid place-items-center opacity-0 scale-75 transition duration-300 group-hover:opacity-100 group-hover:scale-100'>
          <Icon name='play' size={38}/>
        </span>
      </div>
      <p className='truncate text-[15px] font-semibold'>{song.title}</p>
      <p className='truncate text-[13px] text-potify-muted'>{song.artist}</p>
    </button>
  )
}

export default SongCard
