'use client'
import React from 'react'
import { signIn } from 'next-auth/react';
import { useCanPlay } from '../AuthProvider';
import SongCard from '../ui/SongCard';

export const favoriteSongs = [
  {
    vidId: "ijAws2rsr7o",
    title: "Bohemian Rhapsody",
    artist: "Queen",
    coverArt: "https://tse2.mm.bing.net/th?q=Queen+Bohemian+Rhapsody+album+cover&w=500&h=500&c=7",
  },
  {
    vidId: "akApFi2drr0",
    title: "Fukashigi no Carte",
    artist: "Seishun Buta Yarou Cast",
    coverArt: "https://tse2.mm.bing.net/th?q=Rascal+Does+Not+Dream+of+Bunny+Girl+Senpai+Fukashigi+no+Carte+album+cover&w=500&h=500&c=7",
  },
  {
    vidId: "Cb0JZhdmjtg",
    title: "IRIS OUT",
    artist: "Kenshi Yonezu",
    coverArt: "https://tse2.mm.bing.net/th?q=Kenshi+Yonezu+album+cover&w=500&h=500&c=7",
  },
  {
    vidId: "tEXYfT_G0W0",
    title: "New Person, Same Old Mistakes",
    artist: "Tame Impala",
    coverArt: "https://tse2.mm.bing.net/th?q=Tame+Impala+Currents+album+cover&w=500&h=500&c=7",
  },
  {
    vidId: "njoBMZD_jP0",
    title: "The Wonder of You",
    artist: "Elvis Presley",
    coverArt: "https://tse2.mm.bing.net/th?q=Elvis+Presley+The+Wonder+of+You+album+cover&w=500&h=500&c=7",
  },
  {
    vidId: "i3MKTm-49uI",
    title: "Bring Me To Life",
    artist: "Evanescence",
    coverArt: "https://tse2.mm.bing.net/th?q=Evanescence+Fallen+album+cover&w=500&h=500&c=7",
  }
];

const LandingPage = () => {
    const canPlay = useCanPlay();

    return (
        <div className='px-4 pt-6 pb-8 md:px-7 md:pt-12'>
            <h1 className='max-w-xl font-title font-extrabold text-4xl md:text-6xl text-balance'>Your own music player</h1>
            <p className='mt-4 max-w-md md:text-lg text-potify-muted'>
                {canPlay
                    ? 'Search and play, no account needed. Potify is still being built, so only invited people can log in and save songs.'
                    : 'Search, play and keep the songs you like. Potify is still being built, so only invited people can log in.'}
            </p>
            <button onClick={() => signIn('google')} className='mt-6 h-12 px-7 rounded-lg bg-potify-crimson text-white font-title font-bold text-[17px] transition hover:brightness-110'>
                Log in with Google
            </button>

            <h2 className='mt-12 mb-3 font-title font-bold text-[21px] md:text-2xl'>Favorites</h2>
            <div className='flex md:grid md:grid-cols-[repeat(auto-fill,minmax(160px,1fr))] gap-3 md:gap-5 -mx-4 px-4 md:mx-0 md:px-0 overflow-x-auto [scrollbar-width:none]'>
                {favoriteSongs.map((song) => (
                    <SongCard key={song.vidId} song={song}/>
                ))}
            </div>
        </div>
    )
}

export default LandingPage
