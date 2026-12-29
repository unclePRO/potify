'use client'
import React from 'react'
import usePlayerStore from '@/store/usePlayerStore';
import Cover from './Cover';
import Icon from './Icon';

const MAX_SHOWN = 50;

// songs after the current one
const QueueList = () => {
  const queue = usePlayerStore((state) => state.queue);
  const songIndex = usePlayerStore((state) => state.songIndex);
  const playFromQueue = usePlayerStore((state) => state.playFromQueue);
  const removeFromQueue = usePlayerStore((state) => state.removeFromQueue);

  const nextSongs = queue.slice(songIndex + 1);

  if (nextSongs.length === 0) {
    return <p className='text-[15px] text-potify-muted'>Nothing here yet. Add songs from any list.</p>
  }

  return (
    <div>
      {nextSongs.slice(0, MAX_SHOWN).map((song, i) => {
        const index = songIndex + 1 + i;
        return (
          <div key={`${song.vidId}-${index}`} className='flex items-center -mx-2 rounded-lg hover:bg-potify-hover/60'>
            <button onClick={() => playFromQueue(index)} aria-label={`Play ${song.title}`} className='flex-1 min-w-0 flex items-center gap-3 p-2 text-left'>
              <Cover src={song.coverArt} size={92} className='w-11.5 h-11.5 rounded-md'/>
              <span className='min-w-0'>
                <span className='block truncate text-[15px] font-semibold'>{song.title}</span>
                <span className='block truncate text-[13px] text-potify-muted'>{song.artist}</span>
              </span>
            </button>
            <button
              onClick={() => removeFromQueue(index)}
              aria-label={`Remove ${song.title} from queue`}
              title='Remove'
              className='shrink-0 w-11 h-11 grid place-items-center rounded-lg text-potify-muted hover:text-potify-text'
            >
              <Icon name='close' size={17}/>
            </button>
          </div>
        )
      })}
      {nextSongs.length > MAX_SHOWN && (
        <p className='mt-3 text-[13px] text-potify-muted'>and {nextSongs.length - MAX_SHOWN} more</p>
      )}
    </div>
  )
}

export default QueueList
