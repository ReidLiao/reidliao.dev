'use client'

import { clsxm } from '@zolplay/utils'
import { motion } from 'framer-motion'
import Link from 'next/link'
import React from 'react'

import { ResponsiveSanityImage } from '~/components/ResponsiveSanityImage'
import { type HeroPhoto } from '~/sanity/queries'

export function Photos({ photos }: { photos: HeroPhoto[] }) {
  const photoCount = Math.max(photos.length, 1)
  const desktopWidth = `calc(${100 / photoCount}vw - ${4 * photoCount}px)`
  const expandedWidth = `calc(${(100 / photoCount) * 1.38}vw - ${4 * photoCount * 1.38}px)`
  const photoSizes = `(width < 640px) max(160px, calc(50vw - 64px)), (width < 768px) max(160px, ${desktopWidth}), max(288px, ${expandedWidth})`
  const photoWidths = {
    '--photo-width-tablet': `max(160px, ${desktopWidth})`,
    '--photo-width-desktop': desktopWidth,
    '--expanded-w': expandedWidth,
  } as React.CSSProperties

  return (
    <motion.div
      className="mt-16 sm:mt-20"
      initial={{ scale: 0.94, y: 12 }}
      animate={{ scale: 1, y: 0 }}
      transition={{
        delay: 0.35,
        duration: 0.45,
        ease: 'easeOut',
      }}
    >
      <div
        className="-my-4 flex w-full snap-x snap-proximity scroll-pl-4 justify-start gap-4 overflow-x-auto px-4 py-4 sm:gap-6 md:justify-center md:overflow-x-hidden md:px-0"
        style={photoWidths}
      >
        {photos.map((photo, idx) => {
          const imageName = photo.description?.trim() || `首页精选图片 ${idx + 1}`
          const cardClassName = clsxm(
            'group relative h-40 w-[calc(50vw_-_64px)] flex-none shrink-0 snap-start overflow-hidden rounded-xl bg-zinc-100 ring-2 ring-emerald-800/20 transition-[width,filter,opacity] duration-300 hover:opacity-100 hover:[filter:grayscale(0)] dark:bg-zinc-800 dark:ring-emerald-400/10 sm:w-[var(--photo-width-tablet)] md:h-72 md:w-[var(--photo-width-desktop)] md:rounded-3xl md:opacity-90 md:[filter:grayscale(0.4)] md:hover:!w-[var(--expanded-w)]',
            idx % 2 === 0 ? 'sm:rotate-2' : 'sm:-rotate-1'
          )
          const image = (
            <ResponsiveSanityImage
              src={photo.url}
              variant="gallery"
              quality={75}
              alt={imageName}
              width={500}
              height={500}
              sizes={photoSizes}
              className="pointer-events-none absolute inset-0 h-full w-full select-none object-cover"
              fetchPriority={idx === 0 ? 'high' : undefined}
              loading={idx === 0 ? 'eager' : 'lazy'}
              placeholder={photo.lqip ? 'blur' : 'empty'}
              blurDataURL={photo.lqip}
            />
          )

          return photo.link ? (
            <Link
              key={photo.url ?? idx}
              href={photo.link}
              aria-label={`打开精选内容：${imageName}`}
              className={cardClassName}
            >
              {image}
            </Link>
          ) : (
            <div
              key={photo.url ?? idx}
              className={cardClassName}
            >
              {image}
            </div>
          )
        })}
      </div>
    </motion.div>
  )
}
