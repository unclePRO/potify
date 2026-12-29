'use client'
import React from 'react'
import usePlayerStore from '@/store/usePlayerStore';
import Cover from './Cover';
import Icon from './Icon';

const MAX_SHOWN = 50;

const Row = ({ song, onPlay, onRemove }) => (
  <div className='flex items-center -mx-2 rounded-lg hover:bg-potify-hover/60'>
    <button onClick={onPlay} aria-label={`Play ${song.title}`} className='flex-1 min-w-0 flex items-center gap-3 p-2 text-left'>
      <Cover src={song.coverArt} size={92} className='w-11.5 h-11.5 rounded-md'/>
      <span className='min-w-0'>
        <span className='block truncate text-[15px] font-semibold'>{song.title}</span>
        <span className='block truncate text-[13px] text-potify-muted'>{song.artist}</span>
      </span>
    </button>
    <button
      onClick={onRemove}
      aria-label={`Remove ${song.title} from queue`}
      title='Remove'
      className='shrink-0 w-11 h-11 grid place-items-center rounded-lg text-potify-muted hover:text-potify-text'
    >
      <Icon name='close' size={17}/>
    </button>
  </div>
)

const Heading = ({ children }) => <h3 className='mt-4 first:mt-0 mb-1 text-[13px] font-semibold text-potify-muted'>{children}</h3>

// songs after the current one: the ones you added, then the rest of the list
const QueueList = () => {
  const { queue, songIndex, added, playFromQueue, removeFromQueue, playFromAdded, removeFromAdded } = usePlayerStore();

  const nextSongs = queue.slice(songIndex + 1);

  if (nextSongs.length === 0 && added.length === 0) {
    return <p className='text-[15px] text-potify-muted'>Nothing here yet. Add songs from any list.</p>
  }

  return (
    <div>
      {added.length > 0 && <Heading>Added by you</Heading>}
      {added.map((song, index) => (
        <Row key={`${song.vidId}-${index}`} song={song} onPlay={() => playFromAdded(index)} onRemove={() => removeFromAdded(index)}/>
      ))}

      {added.length > 0 && nextSongs.length > 0 && <Heading>Then from the list</Heading>}
      {nextSongs.slice(0, MAX_SHOWN).map((song, i) => {
        const index = songIndex + 1 + i;
        return <Row key={`${song.vidId}-${index}`} song={song} onPlay={() => playFromQueue(index)} onRemove={() => removeFromQueue(index)}/>
      })}
      {nextSongs.length > MAX_SHOWN && (
        <p className='mt-3 text-[13px] text-potify-muted'>and {nextSongs.length - MAX_SHOWN} more</p>
      )}
    </div>
  )
}

export default QueueList
