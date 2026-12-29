'use client'
import React from 'react'
import usePlayerStore from '@/store/usePlayerStore';
import Icon from './Icon';

const LikeButton = ({ song, size = 21, className = '', onPlaying = false }) => {
  const liked = usePlayerStore((state) => !!state.likedSongs[song.vidId]);
  const toggleLike = usePlayerStore((state) => state.toggleLike);
  const label = liked ? 'Unlike' : 'Like';

  // crimson heart, but white when its on the crimson background
  const color = onPlaying ? 'text-potify-text' : liked ? 'text-potify-hot' : 'text-potify-muted hover:text-potify-text';

  return (
    <button
      onClick={() => toggleLike(song)}
      aria-label={`${label} ${song.title}`}
      title={label}
      className={`shrink-0 w-11 h-11 grid place-items-center rounded-lg transition active:scale-90 ${color} ${className}`}
    >
      <Icon name={liked ? 'heartFull' : 'heart'} size={size}/>
    </button>
  )
}

export default LikeButton
