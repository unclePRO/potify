'use client'
import React, { Suspense, useState } from 'react'
import Image from 'next/image';
import Link from 'next/link';
import { signIn, signOut, useSession } from "next-auth/react";
import usePlayerStore from '@/store/usePlayerStore';
import { useCanPlay } from '../AuthProvider';
import SearchBox from '../ui/SearchBox';

const Navbar = () => {
  const { data: session } = useSession();
  const canPlay = useCanPlay();
  const [menuOpen, setMenuOpen] = useState(false);
  const setPanelOpen = usePlayerStore((state) => state.setPanelOpen);

  const name = session?.user?.name || 'You';

  return (
    <header className="shrink-0 h-16 md:h-18 flex items-center justify-between gap-6 px-4 md:px-6">

        {/* LOGO */}
        <Link href={"/"} onClick={() => setPanelOpen(false)} className='md:flex-1 min-w-fit flex items-center gap-2.5 font-title font-extrabold text-2xl'>
          <Image src="/logo.png" alt="" width={42} height={42} priority className='w-9.5 h-9.5 md:w-10.5 md:h-10.5'/>
          Potify
        </Link>

        {/* SEARCH, on phone its on the search page */}
        {canPlay && (
          <Suspense>
            <SearchBox className='hidden md:block w-full max-w-130'/>
          </Suspense>
        )}

        {/* LOGIN */}
        <div className='relative md:flex-1 min-w-fit flex justify-end'>
          {session ? (
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label='Account'
              aria-expanded={menuOpen}
              className='h-11 p-1 md:pr-4 flex items-center gap-2.5 rounded-lg bg-potify-surface font-semibold text-[15px]'
            >
              <span className='w-9 h-9 grid place-items-center rounded-md bg-potify-brown text-white font-title font-bold'>{name[0].toUpperCase()}</span>
              <span className='hidden md:block max-w-40 truncate'>{name.split(' ')[0]}</span>
            </button>
          ) : (
            <button onClick={() => signIn('google')} className='h-11 px-5 rounded-lg bg-potify-crimson text-white font-title font-bold transition hover:brightness-110'>
              Log in
            </button>
          )}

          {menuOpen && session && (
            <>
              {/* click anywhere else to close */}
              <div onClick={() => setMenuOpen(false)} className='fixed inset-0 z-40'></div>
              <div className='absolute right-0 top-13 z-50 w-60 p-1.5 rounded-xl bg-potify-hover shadow-xl'>
                <p className='px-3 py-2 truncate text-[13px] text-potify-muted'>{session.user.email}</p>
                <button onClick={() => signOut()} className='w-full h-11 px-3 rounded-lg text-left text-[15px] font-semibold hover:bg-potify-surface'>Log out</button>
              </div>
            </>
          )}
        </div>
    </header>
  )
}

export default Navbar
