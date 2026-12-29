'use client'
import React from 'react'
import usePlayerStore from '@/store/usePlayerStore'
import { getListLength } from '@/lib/time';
import Cover from './Cover';
import Equalizer from './Equalizer';
import Icon from './Icon';
import LikeButton from './LikeButton';

const columns = 'md:grid md:grid-cols-[minmax(0,5fr)_minmax(0,3fr)_4rem_6rem] md:gap-4';

// first 4 covers together, or just one if there are not enough songs
const ListCover = ({ songs }) => {
  const size = 'shrink-0 w-29 h-29 md:w-43 md:h-43 rounded-xl overflow-hidden';
  if (songs.length < 4) return <Cover src={songs[0]?.coverArt} size={344} className={size}/>

  return (
    <div className={`${size} grid grid-cols-2`}>
      {songs.slice(0, 4).map((song) => (
        <Cover key={song.vidId} src={song.coverArt} size={172} className='w-full h-full min-h-0'/>
      ))}
    </div>
  )
}

// small tick for songs that are already on disk
const SavedTick = () => (
  <span role='img' aria-label='Saved on disk' title='Saved on disk, plays instantly' className='shrink-0 w-3.5 h-3.5 grid place-items-center rounded-full bg-potify-text text-potify-void'>
    <Icon name='check' size={10}/>
  </span>
)

// hover on a song: cover gets darker and a play button shows on it
const HoverCover = ({ song, isCurrent }) => {
  const isPlaying = usePlayerStore((state) => state.isPlaying);

  return (
    <span className='relative shrink-0 rounded-md overflow-hidden bg-black'>
      <Cover src={song.coverArt} size={100} className='w-12.5 h-12.5 md:w-11.5 md:h-11.5 transition duration-300 group-hover:opacity-40'/>
      <span className='absolute inset-0 grid place-items-center opacity-0 scale-75 transition duration-300 group-hover:opacity-100 group-hover:scale-100'>
        <Icon name={isCurrent && isPlaying ? 'pause' : 'play'} size={22}/>
      </span>
    </span>
  )
}

const SongList = ({ listName, songsList, isSearch = false }) => {
    const { addToQueue, setQueue, togglePlay } = usePlayerStore.getState();
    const currentVidId = usePlayerStore((state) => state.currentSong?.vidId);

    const handlePlay = (song, index) => {
        if (song.vidId === currentVidId) togglePlay();
        else setQueue(songsList, index);
    }

    return (
        <div className='px-4 pt-2 pb-6 md:px-7'>
            {isSearch ? (
                <h1 className='mb-4 truncate font-title font-extrabold text-2xl md:text-4xl'>{listName}</h1>
            ) : (
                <div className='flex items-center gap-4 md:gap-7 mb-5'>
                    <ListCover songs={songsList}/>
                    <div className='flex-1 min-w-0'>
                        <h1 className='font-title font-extrabold text-3xl md:text-[54px] leading-tight md:leading-none'>{listName}</h1>
                        <p className='mt-1 md:mt-3 text-sm md:text-base text-potify-muted'>
                            {songsList.length} {songsList.length === 1 ? 'song' : 'songs'}, {getListLength(songsList)}
                        </p>
                        <div className='hidden md:flex gap-2.5 mt-5'><ListButtons songsList={songsList}/></div>
                    </div>
                </div>
            )}
            {!isSearch && <div className='flex md:hidden gap-2.5 mb-4'><ListButtons songsList={songsList}/></div>}

            <div className={`hidden ${columns} px-2 pb-2 text-sm text-potify-muted`}>
                <p>Title</p>
                <p>Artist</p>
                <p className='text-right'>Time</p>
            </div>

            {songsList.map((song, index) => {
                const isCurrent = song.vidId === currentVidId;
                return (
                    <div
                        key={song.vidId}
                        className={`group ${columns} flex items-center rounded-lg -mx-2 md:mx-0 ${isCurrent ? 'bg-potify-playing' : 'hover:bg-potify-surface'}`}
                    >
                        <button onClick={() => handlePlay(song, index)} aria-label={`Play ${song.title}`} className='flex-1 min-w-0 flex items-center gap-3 p-2 text-left'>
                            <HoverCover song={song} isCurrent={isCurrent}/>
                            <span className='min-w-0'>
                                <span className='flex items-center gap-2.5'>
                                    <span className='truncate font-semibold'>{song.title}</span>
                                    {isCurrent && <Equalizer/>}
                                    {song.saved && <span className='hidden md:block'><SavedTick/></span>}
                                </span>
                                <span className={`md:hidden flex items-center gap-1.5 text-[13px] ${isCurrent ? 'text-potify-text' : 'text-potify-muted'}`}>
                                    {song.saved && <SavedTick/>}
                                    <span className='truncate'>{song.artist}{song.duration ? `, ${song.duration}` : ''}</span>
                                </span>
                            </span>
                        </button>
                        <p className={`hidden md:block truncate text-[15px] ${isCurrent ? '' : 'text-potify-muted'}`}>{song.artist}</p>
                        <p className={`hidden md:block text-right text-[15px] tabular-nums ${isCurrent ? '' : 'text-potify-muted'}`}>{song.duration}</p>
                        <div className='shrink-0 flex justify-end'>
                            <button
                                onClick={() => addToQueue(song)}
                                aria-label={`Add ${song.title} to queue`}
                                title='Add to queue'
                                className={`shrink-0 w-11 h-11 grid place-items-center rounded-lg transition hover:text-potify-text active:scale-90 ${isCurrent ? 'text-potify-text' : 'text-potify-muted'}`}
                            >
                                <Icon name='addToQueue' size={21}/>
                            </button>
                            <LikeButton song={song} onPlaying={isCurrent}/>
                        </div>
                    </div>
            )})}
        </div>
    )
}

const ListButtons = ({ songsList }) => {
    const { playAll, playShuffled } = usePlayerStore.getState();
    const style = 'flex-1 md:flex-none h-12 px-6 flex items-center justify-center gap-2 rounded-lg font-title font-bold text-[17px] transition hover:brightness-110 active:scale-98';

    return (
        <>
            <button onClick={() => playAll(songsList)} className={`${style} bg-potify-crimson text-white`}>
                <Icon name='play' size={18}/> Play all
            </button>
            <button onClick={() => playShuffled(songsList)} className={`${style} bg-potify-surface`}>
                <Icon name='shuffle' size={20}/> Shuffle
            </button>
        </>
    )
}

export default SongList
