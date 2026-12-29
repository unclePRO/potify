'use client'
import React, { useState } from 'react'
import useSettingsStore from '@/store/useSettingsStore';
import Icon from '../ui/Icon';

const VolumeControl = () => {
  const { volume, setVolume } = useSettingsStore();
  const [lastVolume, setLastVolume] = useState(1);

  const label = volume === 0 ? 'Unmute' : 'Mute';

  const handleMute = () => {
    if (volume === 0) return setVolume(lastVolume);
    setLastVolume(volume);
    setVolume(0);
  }

  return (
    <div className='flex items-center'>
      <button onClick={handleMute} aria-label={label} title={label} className='w-11 h-11 grid place-items-center rounded-lg'>
        <Icon name={volume === 0 ? 'mute' : 'volume'}/>
      </button>
      <input
        type='range'
        min={0}
        max={1}
        step={0.01}
        value={volume}
        onChange={(e) => setVolume(Number(e.target.value))}
        aria-label='Volume'
        className='slider w-26'
        style={{ '--filled': `${volume * 100}%` }}
      />
    </div>
  )
}

export default VolumeControl
