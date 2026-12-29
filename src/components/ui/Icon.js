import React from 'react'

const heartPath = <path d="M12 20.5S3.5 15.4 3.5 9.3A4.7 4.7 0 0 1 12 6.6a4.7 4.7 0 0 1 8.5 2.7C20.5 15.4 12 20.5 12 20.5Z"/>;

// line icons, drawn with a stroke
const lines = {
  heart: heartPath,
  heartFull: heartPath,
  home: <path d="M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1Z"/>,
  search: <><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/></>,
  sidebar: <><rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><path d="M9.5 4.5v15"/></>,
  queue: <path d="M4 6h16M4 12h16M4 18h10"/>,
  addToQueue: <><path d="M4 6h16M4 12h16M4 18h7"/><path d="M15 15.5v6l5-3Z" fill="currentColor"/></>,
  shuffle: <path d="M3 7h3.5c5 0 6 10 11 10H21M3 17h3.5c1.7 0 2.9-1.1 3.9-2.6M13.6 9.6C14.6 8.1 15.8 7 17.5 7H21M18.5 4 21.5 7l-3 3M18.5 14l3 3-3 3"/>,
  loop: <path d="M4 12V9.5A3.5 3.5 0 0 1 7.5 6H19M16 3l3 3-3 3M20 12v2.5a3.5 3.5 0 0 1-3.5 3.5H5M8 21l-3-3 3-3"/>,
  loopOne: <><path d="M4 12V9.5A3.5 3.5 0 0 1 7.5 6H19M16 3l3 3-3 3M20 12v2.5a3.5 3.5 0 0 1-3.5 3.5H5M8 21l-3-3 3-3"/><path d="m11 10.5 1.5-1v5" strokeWidth={1.8}/></>,
  close: <path d="m6 6 12 12M18 6 6 18"/>,
  down: <path d="m5 9 7 7 7-7"/>,
  check: <path d="m5 12.5 4.5 4.5L19 7.5"/>,
  volume: <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5ZM15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>,
  mute: <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5ZM16 9.5l5 5M21 9.5l-5 5"/>,
};

// solid icons
const solids = {
  play: <path d="M7 4.6v14.8a1 1 0 0 0 1.54.84l11.3-7.4a1 1 0 0 0 0-1.68L8.54 3.76A1 1 0 0 0 7 4.6Z"/>,
  pause: <><rect x="5.5" y="4" width="4.5" height="16" rx="1"/><rect x="14" y="4" width="4.5" height="16" rx="1"/></>,
  prev: <><path d="M19 5.8v12.4a1 1 0 0 1-1.56.83L8 12.83a1 1 0 0 1 0-1.66l9.44-6.2A1 1 0 0 1 19 5.8Z"/><rect x="4" y="5" width="2.6" height="14" rx="0.8"/></>,
  next: <><path d="M5 5.8v12.4a1 1 0 0 0 1.56.83L16 12.83a1 1 0 0 0 0-1.66L6.56 4.97A1 1 0 0 0 5 5.8Z"/><rect x="17.4" y="5" width="2.6" height="14" rx="0.8"/></>,
};

const Icon = ({ name, size = 22, className = '' }) => {
  const solid = solids[name];

  return (
    <svg
      aria-hidden='true'
      width={size}
      height={size}
      viewBox='0 0 24 24'
      fill={solid || name === 'heartFull' ? 'currentColor' : 'none'}
      stroke={solid ? 'none' : 'currentColor'}
      strokeWidth={2}
      strokeLinecap='round'
      strokeLinejoin='round'
      className={`shrink-0 ${className}`}
    >
      {solid || lines[name]}
    </svg>
  )
}

export default Icon
