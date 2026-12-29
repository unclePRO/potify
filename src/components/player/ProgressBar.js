import React from 'react'
import { formatTime } from '@/lib/time';

const ProgressBar = ({ PBcurrentTime, PBduration, onScrub }) => {
  const progressPercent = PBduration > 0 ? (PBcurrentTime / PBduration) * 100 : 0;

  return (
    <div className="w-full">
      <input
        type='range'
        min={0}
        max={PBduration || 1}
        step='any'
        value={PBcurrentTime}
        onChange={onScrub}
        disabled={!PBduration}
        aria-label='Seek'
        aria-valuetext={formatTime(PBcurrentTime)}
        className='slider block w-full'
        style={{ '--filled': `${progressPercent}%`, '--slider-color': '#EB1B45' }}
      />
      <div className='flex justify-between mt-3 text-[13px] text-potify-muted tabular-nums'>
        <span>{formatTime(PBcurrentTime)}</span>
        <span>{formatTime(PBduration)}</span>
      </div>
    </div>
  )
}

export default ProgressBar
