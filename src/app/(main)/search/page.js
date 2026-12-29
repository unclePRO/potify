import React, { Suspense } from 'react'
import SearchBox from '@/components/ui/SearchBox';
import SongList from '@/components/ui/SongList';
import SongListLoading from '@/components/ui/SongListLoading';
import { checkUser } from '@/lib/checkUser';
import { searchSongs } from '@/services/search';
import { getSavedSong } from '@/services/ytdlp';

const Text = ({ children }) => <p className='px-4 pt-2 md:px-7 text-potify-muted'>{children}</p>

const Results = async ({ query }) => {
  let songs;
  try {
    songs = await searchSongs(query);
  } catch (error) {
    console.error("Search page Error:", error);
    return <Text>Search is not working right now. Try again in a minute.</Text>
  }

  if (songs.length === 0) return <Text>No songs found for “{query}”.</Text>

  const songsList = songs.map((song) => ({ ...song, saved: !!getSavedSong(song.vidId) }));
  return <SongList isSearch listName={`Songs for “${query}”`} songsList={songsList}/>
}

const SearchPage = async ({ searchParams }) => {
  const { q } = await searchParams;
  const query = String(q || '').trim();

  const user = await checkUser();
  if (!user) return <Text>Log in to search songs.</Text>

  return (
    <div>
      <SearchBox className='md:hidden mx-4 mb-4'/>

      {query ? (
        <Suspense key={query} fallback={<SongListLoading/>}>
          <Results query={query}/>
        </Suspense>
      ) : (
        <Text>Search for a song or an artist.</Text>
      )}
    </div>
  )
}

export default SearchPage
