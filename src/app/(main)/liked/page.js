'use client'
import SongList from '@/components/ui/SongList'
import SongListLoading from '@/components/ui/SongListLoading';
import React from 'react'
import usePlayerStore from '@/store/usePlayerStore';
import { useSession } from 'next-auth/react';

const LikedPage = () => {
  const { likedSongs, likesLoaded } = usePlayerStore();
  const { status } = useSession();

  if (status === "unauthenticated") return <p className='p-4 md:px-7 text-potify-muted'>Log in to see your liked songs.</p>
  if (!likesLoaded) return <SongListLoading/>

  const songs = Object.values(likedSongs);
  if (songs.length === 0) return <p className='p-4 md:px-7 text-potify-muted'>No liked songs yet. Search for a song and press the heart.</p>

  return <SongList listName="Liked songs" songsList={songs}/>
}

export default LikedPage
