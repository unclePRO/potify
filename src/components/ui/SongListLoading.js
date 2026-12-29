import React from 'react'

// grey rows while search is loading
const SongListLoading = () => {
  return (
    <div role='status' aria-label='Searching' className='px-4 pt-2 md:px-7 animate-pulse'>
      <div className='h-8 md:h-10 w-60 mb-6 rounded-lg bg-potify-surface'></div>
      {[1, 2, 3, 4, 5, 6, 7].map((row) => (
        <div key={row} className='flex items-center gap-3 py-2'>
          <div className='w-12 h-12 rounded-md bg-potify-surface'></div>
          <div className='h-4 w-1/2 rounded bg-potify-surface'></div>
        </div>
      ))}
    </div>
  )
}

export default SongListLoading
