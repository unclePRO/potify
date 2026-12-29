'use client'
import React from 'react'
import usePlayerStore from '@/store/usePlayerStore';
import Icon from '../ui/Icon';

const loopLabels = { off: 'Loop is off', all: 'Looping the list', one: 'Looping this song' };

const style = (on) => `w-11 h-11 grid place-items-center rounded-lg transition active:scale-90 ${on ? 'text-potify-hot' : 'text-potify-muted hover:text-potify-text'}`;

export const ShuffleButton = () => {
  const shuffle = usePlayerStore((state) => state.shuffle);
  const toggleShuffle = usePlayerStore((state) => state.toggleShuffle);
  const label = shuffle ? 'Shuffle is on' : 'Shuffle is off';

  return (
    <button onClick={toggleShuffle} aria-label={label} title={label} aria-pressed={shuffle} className={style(shuffle)}>
      <Icon name='shuffle' size={21}/>
    </button>
  )
}

export const LoopButton = () => {
  const loop = usePlayerStore((state) => state.loop);
  const toggleLoop = usePlayerStore((state) => state.toggleLoop);

  return (
    <button onClick={toggleLoop} aria-label={loopLabels[loop]} title={loopLabels[loop]} className={style(loop !== 'off')}>
      <Icon name={loop === 'one' ? 'loopOne' : 'loop'} size={21}/>
    </button>
  )
}
