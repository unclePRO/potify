'use client'
import React from 'react'
import usePlayerStore from '@/store/usePlayerStore';

const bars = ['[animation-duration:0.8s]', '[animation-duration:0.6s]', '[animation-duration:0.7s]'];

// the small moving bars next to the song thats playing
const Equalizer = () => {
  const isPlaying = usePlayerStore((state) => state.isPlaying);

  return (
    <span role='img' aria-label={isPlaying ? 'Playing now' : 'Paused'} className='shrink-0 flex items-end gap-0.5 h-3.5'>
      {bars.map((bar) => (
        <i
          key={bar}
          className={`block w-1 h-full rounded-[1px] bg-potify-text origin-bottom ${bar} ${isPlaying ? 'animate-equalizer' : 'scale-y-30'}`}
        />
      ))}
    </span>
  )
}

export default Equalizer
