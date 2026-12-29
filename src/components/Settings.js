'use client'
import { useEffect } from 'react'
import { useSession } from 'next-auth/react';
import usePlayerStore from '@/store/usePlayerStore';
import useSettingsStore from '@/store/useSettingsStore';

// loads things the whole app needs, shows nothing
const Settings = () => {
  const { status } = useSession();
  const fetchSongs = usePlayerStore((state) => state.fetchSongs);

  useEffect(() => {
    useSettingsStore.persist.rehydrate();
  }, []);

  // liked songs, so hearts are right on every page
  useEffect(() => {
    if (status === "authenticated") fetchSongs();
  }, [fetchSongs, status]);

  return null;
}

export default Settings
