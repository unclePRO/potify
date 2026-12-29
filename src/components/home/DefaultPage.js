'use client'
import React from 'react'
import Link from 'next/link'
import usePlayerStore from '@/store/usePlayerStore'
import { getListLength } from '@/lib/time';
import Icon from '../ui/Icon';
import SongCard from '../ui/SongCard'

const HomePage = () => {
  const { likedSongs, likesLoaded, setQueue, playAll } = usePlayerStore();

  const songs = Object.values(likedSongs);
  const newestFirst = [...songs].reverse();

  const details = !likesLoaded ? 'Loading...'
    : songs.length === 0 ? 'Press the heart on a song to add it'
    : `${songs.length} ${songs.length === 1 ? 'song' : 'songs'}, ${getListLength(songs)}`;

  return (
    <div className='px-4 pt-1 pb-6 md:px-7 md:pt-2'>
      <h1 className='sr-only'>Home</h1>

      {/* tile opens the page, play button plays them directly */}
      <div className='relative w-full md:w-105 h-20 md:h-24 pr-4 flex items-center gap-4 rounded-xl overflow-hidden bg-potify-brown text-white transition hover:brightness-110'>
        <span className='shrink-0 h-full aspect-square grid place-items-center bg-potify-crimson'><Icon name='heartFull' size={32}/></span>
        <span className='flex-1 min-w-0'>
          {/* after:inset-0 makes the whole tile clickable */}
          <Link href='/liked' className='block font-title font-bold text-xl md:text-[23px] after:absolute after:inset-0 after:rounded-xl focus-visible:outline-none focus-visible:after:outline-2 after:-outline-offset-2'>Liked songs</Link>
          <span className='block truncate text-sm text-white/85'>{details}</span>
        </span>
        {songs.length > 0 && (
          <button
            onClick={() => playAll(songs)}
            aria-label='Play liked songs'
            title='Play'
            className='relative shrink-0 w-11 h-11 grid place-items-center rounded-lg bg-potify-text text-potify-void transition hover:scale-105 active:scale-95'
          >
            <Icon name='play' size={20}/>
          </button>
        )}
      </div>

      {songs.length > 0 && (
        <>
          <h2 className='mt-7 mb-3 font-title font-bold text-[21px] md:text-2xl'>Recently liked</h2>
          <div className='flex md:grid md:grid-cols-[repeat(auto-fill,minmax(160px,1fr))] gap-3 md:gap-5 -mx-4 px-4 md:mx-0 md:px-0 overflow-x-auto [scrollbar-width:none]'>
            {newestFirst.slice(0, 12).map((song, index) => (
              <SongCard key={song.vidId} song={song} onPlay={() => setQueue(newestFirst, index)}/>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

export default HomePage
