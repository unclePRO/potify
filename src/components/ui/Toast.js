'use client'
import React from 'react'
import usePlayerStore from '@/store/usePlayerStore';

const Toast = () => {
  const message = usePlayerStore((state) => state.message);

  return (
    <div role='status' className='fixed top-4 inset-x-4 z-60 flex justify-center pointer-events-none'>
      {message && (
        <p className='px-5 py-3 rounded-lg bg-potify-text text-potify-void text-sm font-semibold shadow-lg'>{message}</p>
      )}
    </div>
  )
}

export default Toast
