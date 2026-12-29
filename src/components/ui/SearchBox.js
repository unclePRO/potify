'use client'
import React, { useEffect, useState } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import usePlayerStore from '@/store/usePlayerStore';
import Icon from './Icon';

const SearchBox = ({ className = '' }) => {
  const router = useRouter();
  const pathname = usePathname();
  const urlQuery = useSearchParams().get('q') || '';
  const [searchQuery, setSearchQuery] = useState(urlQuery);
  const setPanelOpen = usePlayerStore((state) => state.setPanelOpen);

  const onSearchPage = pathname === '/search';

  const search = (query) => {
    const text = query.trim();
    if (text === '' || (onSearchPage && text === urlQuery)) return;

    const url = `/search?q=${encodeURIComponent(text)}`;
    setPanelOpen(false);

    // replace when already searching, so back doesnt go through every word you typed
    if (onSearchPage) router.replace(url);
    else router.push(url);
  };

  const [typed, setTyped] = useState(false);

  //debouncing
  useEffect(() => {
    if (!typed) return;
    const delayBounce = setTimeout(() => {
      setTyped(false);
      search(searchQuery);
    }, 600);
    return () => clearTimeout(delayBounce);
  });

  return (
    <div className={`relative ${className}`}>
      <Icon name='search' size={20} className='absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none text-potify-muted'/>
      <input
        type='search'
        aria-label='Search songs or artists'
        placeholder='Songs or artists'
        value={searchQuery}
        onChange={(e) => { setSearchQuery(e.target.value); setTyped(true); }}
        onKeyDown={(e) => {
          if (e.key !== 'Enter') return;
          setTyped(false);
          search(searchQuery);
          e.target.blur();
        }}
        className='w-full h-12 pl-12 pr-4 rounded-lg bg-potify-surface placeholder:text-potify-muted -outline-offset-2 [&::-webkit-search-cancel-button]:hidden'
      />
    </div>
  )
}

export default SearchBox
