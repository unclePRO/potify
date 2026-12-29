'use client';
import { createContext, useContext } from 'react';
import { SessionProvider, useSession } from "next-auth/react";

const GuestsCanPlay = createContext(false);

export default function AuthProvider({ children, session, guestsCanPlay }) {
  return (
    <GuestsCanPlay value={guestsCanPlay}>
      <SessionProvider session={session}>{children}</SessionProvider>
    </GuestsCanPlay>
  )
}

// is this person logged in, or are guests allowed too (GUESTS_CAN_PLAY)
export function useCanPlay() {
  const { data: session } = useSession();
  const guestsCanPlay = useContext(GuestsCanPlay);
  return !!session || guestsCanPlay;
}
