'use client'
import React from 'react'
import usePlayerStore from '@/store/usePlayerStore';
import Icon from './Icon';

const PlayButton = ({ size = 22, className = '' }) => {
  const isPlaying = usePlayerStore((state) => state.isPlaying);
  const togglePlay = usePlayerStore((state) => state.togglePlay);
  const label = isPlaying ? 'Pause' : 'Play';

  return (
    <button
      onClick={togglePlay}
      aria-label={label}
      title={label}
      className={`shrink-0 grid place-items-center transition hover:brightness-110 active:scale-95 ${className}`}
    >
      <Icon name={isPlaying ? 'pause' : 'play'} size={size}/>
    </button>
  )
}

export default PlayButton
