'use client'
import React from 'react'
import usePlayerStore from '@/store/usePlayerStore';
import useSettingsStore from '@/store/useSettingsStore';
import Icon from '../ui/Icon';
import QueueList from '../ui/QueueList';

// right side of the desktop, lyrics will go here too later
const QueuePanel = () => {
  const { queueOpen, toggleQueue } = useSettingsStore();
  const currentSong = usePlayerStore((state) => state.currentSong);

  if (!queueOpen || !currentSong) return null;

  return (
    <aside aria-label='Queue' className='hidden md:flex flex-col shrink-0 w-86 mt-1 mr-5 mb-3 rounded-xl bg-potify-surface overflow-hidden'>
      <div className='flex items-center justify-between pl-4 pr-2 pt-2'>
        <h2 className='font-title font-bold text-xl'>Up next</h2>
        <button onClick={toggleQueue} aria-label='Close queue' title='Close' className='w-11 h-11 grid place-items-center rounded-lg text-potify-muted hover:text-potify-text'>
          <Icon name='close' size={18}/>
        </button>
      </div>
      <div className='flex-1 overflow-y-auto px-4 pb-4 pt-1'>
        <QueueList/>
      </div>
    </aside>
  )
}

export default QueuePanel
