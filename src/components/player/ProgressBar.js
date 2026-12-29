'use client'
import React, { useState } from 'react'
import { formatTime } from '@/lib/time';

// slider for the song, only jumps when you let go, so dragging doesnt stutter
// thin line on desktop (circle shows on hover), thicker on phone
const ProgressBar = ({ currentTime, duration, onSeek, onDrag, className = '' }) => {
  const [dragTime, setDragTime] = useState(null);

  const time = dragTime ?? currentTime;
  const percent = duration > 0 ? (time / duration) * 100 : 0;

  const drag = (newTime) => {
    setDragTime(newTime);
    onDrag?.(newTime);
  }

  const letGo = () => {
    if (dragTime === null) return;
    onSeek(dragTime);
    drag(null);
  }

  return (
    <input
      type='range'
      min={0}
      max={duration || 1}
      step='any'
      value={time}
      disabled={!duration}
      onChange={(e) => drag(Number(e.target.value))}
      onPointerUp={letGo}
      onPointerCancel={() => drag(null)}
      onKeyUp={letGo}
      onBlur={letGo}
      aria-label='Seek'
      aria-valuetext={`${formatTime(time)} of ${formatTime(duration)}`}
      className={`slider slider-crimson block w-full ${className}`}
      style={{ '--filled': `${percent}%`, '--part': percent / 100 }}
    />
  )
}

export default ProgressBar
