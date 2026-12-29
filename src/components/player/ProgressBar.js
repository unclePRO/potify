import React from 'react'

const ProgressBar = ({ PBcurrentTime, PBduration, onScrub }) => {
  const safeDuration = PBduration === Infinity || !PBduration ? 999 : PBduration;
  const progressPercent = safeDuration > 0 ? (PBcurrentTime / safeDuration) * 100 : 0;

  return (
    <div className="relative w-full">
      <div className='bg-neutral-600 h-0.5 w-full rounded-full'>
        <div
          className='h-full bg-stone-200'
          style={{ width: `${progressPercent}%`}}
          ></div>
      </div>

      {/* invisible slider on top of the bar, taller so its easy to grab */}
      <input
        type='range'
        min={0}
        max={safeDuration}
        step='any'
        value={PBcurrentTime}
        onChange={onScrub}
        disabled={!PBduration || PBduration === Infinity}
        aria-label='Seek'
        className='absolute left-0 -top-2 w-full h-4.5 opacity-0 cursor-pointer disabled:cursor-default'
      />
    </div>
  )
}

export default ProgressBar