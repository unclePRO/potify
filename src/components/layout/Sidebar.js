'use client'
import React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation';
import { useSession } from 'next-auth/react'
import usePlayerStore from '@/store/usePlayerStore';
import useSettingsStore from '@/store/useSettingsStore';
import Icon from '../ui/Icon';

const links = [
  { name: 'Home', href: '/', icon: 'home' },
  { name: 'Liked songs', href: '/liked', icon: 'heart' },
]

const row = 'h-11.5 px-3 flex items-center gap-3.5 rounded-lg font-semibold whitespace-nowrap transition';

const Sidebar = () => {
  const { data: session } = useSession();
  const pathname = usePathname();
  const { sidebarOpen, toggleSidebar } = useSettingsStore();
  const setPanelOpen = usePlayerStore((state) => state.setPanelOpen);

  if (!session) return null;

  const label = sidebarOpen ? 'Collapse sidebar' : 'Expand sidebar';

  return (
    <aside className={`hidden md:block shrink-0 pl-5 pt-1 overflow-hidden transition-[width] ${sidebarOpen ? 'w-62' : 'w-18.5'}`}>
      <nav aria-label='Main' className={`flex flex-col gap-1 ${sidebarOpen ? 'w-54' : 'w-11.5'}`}>
        <button onClick={toggleSidebar} aria-label={label} title={label} aria-expanded={sidebarOpen} className={`${row} text-potify-muted hover:text-potify-text`}>
          <Icon name='sidebar'/>
          {sidebarOpen && 'Collapse'}
        </button>

        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            onClick={() => setPanelOpen(false)}
            aria-label={link.name}
            title={link.name}
            aria-current={pathname === link.href ? 'page' : undefined}
            className={`${row} ${pathname === link.href ? 'bg-potify-hover' : 'hover:bg-potify-surface'}`}
          >
            <Icon name={link.icon}/>
            {sidebarOpen && link.name}
          </Link>
        ))}
      </nav>
    </aside>
  )
}

export default Sidebar
