'use client'
import Image from 'next/image'
import React, { useState } from 'react'

// song cover, shows the vinyl if the picture is missing or broken
const Cover = ({ src, size, className = '', alt = '', priority = false }) => {
  const [brokenSrc, setBrokenSrc] = useState(null);
  const showVinyl = !src || src === brokenSrc;

  return (
    <Image
      src={showVinyl ? '/song-cover.png' : src}
      alt={alt}
      width={size}
      height={size}
      priority={priority}
      draggable={false}
      onError={() => setBrokenSrc(src)}
      className={`shrink-0 object-cover bg-potify-surface ${className}`}
    />
  )
}

export default Cover
