import SongList from '@/components/ui/SongList';
import { checkUser } from '@/lib/checkUser';
import { searchSongs } from '@/services/search';
import React from 'react'

const SearchPage = async ({ searchParams }) => {
  const params = await searchParams;
  const searchQuery = params.q;

  const user = await checkUser();
  if (!user) {
    return <div className="p-4 text-gray-400">Log in to search songs.</div>;
  }

  const searchResults = await searchSongs(String(searchQuery || '')).catch((error) => {
    console.error("Search page Error:", error);
    return [];
  });

  if (searchResults.length === 0) {
    return <div className="p-4 text-gray-400">No songs found or search failed.</div>;
  }

  return (
    <div>
      <SongList
        listName={'Search Results'}
        listAuthor={''}
        listCover={'/song-cover.png'}
        songsList={searchResults}
        />
        {/* {JSON.stringify(searchResults, null, 2)} */}
    </div>
  )
}

export default SearchPage