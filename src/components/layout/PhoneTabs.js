'use client'
import React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation';
import { useSession } from 'next-auth/react'
import Icon from '../ui/Icon';

const tabs = [
  { name: 'Home', href: '/', icon: 'home' },
  { name: 'Search', href: '/search', icon: 'search' },
  { name: 'Liked', href: '/liked', icon: 'heart' },
]

const PhoneTabs = () => {
  const { data: session } = useSession();
  const pathname = usePathname();

  if (!session) return null;

  return (
    <nav aria-label='Main' className='md:hidden shrink-0 grid grid-cols-3 pb-[env(safe-area-inset-bottom)]'>
      {tabs.map((tab) => (
        <Link
          key={tab.href}
          href={tab.href}
          aria-current={pathname === tab.href ? 'page' : undefined}
          className={`h-14 flex flex-col items-center justify-center gap-0.5 text-xs font-semibold ${pathname === tab.href ? 'text-potify-hot' : 'text-potify-muted'}`}
        >
          <Icon name={tab.icon} size={23}/>
          {tab.name}
        </Link>
      ))}
    </nav>
  )
}

export default PhoneTabs
