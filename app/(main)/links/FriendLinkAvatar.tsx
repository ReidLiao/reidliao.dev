'use client'

import Image from 'next/image'
import React from 'react'

type FriendLinkAvatarProps = {
  src: string | null
  siteName: string
}

export function FriendLinkAvatar({ src, siteName }: FriendLinkAvatarProps) {
  const [failedSrc, setFailedSrc] = React.useState<string | null>(null)
  const showImage = Boolean(src) && failedSrc !== src
  const initial = Array.from(siteName.trim())[0] || '站'

  if (!showImage || !src) {
    return (
      <span
        aria-hidden="true"
        className="flex size-11 shrink-0 items-center justify-center rounded-full bg-emerald-700/10 text-sm font-semibold text-emerald-700 ring-1 ring-emerald-700/20 dark:bg-emerald-400/10 dark:text-emerald-400 dark:ring-emerald-400/20"
      >
        {initial}
      </span>
    )
  }

  return (
    <span className="block size-11 shrink-0 overflow-hidden rounded-full bg-zinc-100 ring-1 ring-zinc-900/5 dark:bg-zinc-800 dark:ring-white/10">
      <Image
        src={src}
        alt=""
        width={44}
        height={44}
        loading="lazy"
        onError={() => setFailedSrc(src)}
        className="block size-full object-cover"
      />
    </span>
  )
}
