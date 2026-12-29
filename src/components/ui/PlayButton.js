'use client'
import React from 'react'
import usePlayerStore from '@/store/usePlayerStore';
import Icon from './Icon';

const PlayButton = ({ size = 22, className = '' }) => {
  const isPlaying = usePlayerStore((state) => state.isPlaying);
  const isLoading = usePlayerStore((state) => state.isLoading);
  const togglePlay = usePlayerStore((state) => state.togglePlay);
  const label = isPlaying ? 'Pause' : 'Play';

  return (
    <button
      onClick={togglePlay}
      aria-label={label}
      title={label}
      className={`shrink-0 grid place-items-center transition hover:brightness-110 active:scale-95 ${className}`}
    >
      {isLoading && isPlaying ? (
        <span role='status' aria-label='Loading' style={{ width: size, height: size }} className='rounded-full border-3 border-current/25 border-t-current animate-spin'></span>
      ) : (
        <Icon name={isPlaying ? 'pause' : 'play'} size={size}/>
      )}
    </button>
  )
}

export default PlayButton
