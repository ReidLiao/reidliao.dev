'use client'

import {
  AnimatePresence,
  useMotionTemplate,
  useMotionValue,
} from 'framer-motion'
import { motion } from 'framer-motion'
import Image from 'next/image'
import React from 'react'

import { ExternalLinkIcon } from '~/assets'
import { Badge } from '~/components/shadcn/badge'
import { buttonVariants } from '~/components/shadcn/button'
import { Card, CardDescription } from '~/components/shadcn/card'
import { buttonBaseStyles } from '~/components/ui/buttonStyles'
import { cdnImageSrc } from '~/lib/cdn-image'
import { cn } from '~/lib/utils'
import { urlForImage } from '~/sanity/lib/image'
import { type Project } from '~/sanity/schemas/project'

export function ProjectCard({ project }: { project: Project }) {
  const { url, icon, name, description } = project
  const badge = project.badge?.trim()
  const badgeVariant =
    badge === '优惠' || badge === '限时' ? 'offer'
    : badge === '本站在用' || badge === '推荐' ? 'default'
    : 'secondary'
  const hostname = URL.canParse(url) ? new URL(url).hostname : ''

  const mouseX = useMotionValue(0)
  const mouseY = useMotionValue(0)
  const radius = useMotionValue(0)
  const handleMouseMove = React.useCallback(
    ({ clientX, clientY, currentTarget }: React.MouseEvent) => {
      const bounds = currentTarget.getBoundingClientRect()
      mouseX.set(clientX - bounds.left)
      mouseY.set(clientY - bounds.top)
      radius.set(Math.sqrt(bounds.width ** 2 + bounds.height ** 2) / 2)
    },
    [mouseX, mouseY, radius]
  )
  const maskBackground = useMotionTemplate`radial-gradient(circle ${radius}px at ${mouseX}px ${mouseY}px, black 40%, transparent)`
  const [isHovering, setIsHovering] = React.useState(false)
  return (
    <Card
      as="li"
      data-slot="card"
      className="flex w-full flex-col gap-4 rounded-2xl p-5 transition-[transform,border-color] duration-200 ease-out motion-safe:hover:-translate-y-0.5 hover:border-emerald-700/50 focus-within:border-emerald-700/60 has-[:active]:border-emerald-700/70 dark:hover:border-emerald-400/50 dark:focus-within:border-emerald-400/60 dark:has-[:active]:border-emerald-400/70"
      onMouseEnter={() => setIsHovering(true)}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setIsHovering(false)}
    >
      <div data-slot="card-header" className="relative z-10 flex items-center gap-3">
        <div className="flex h-10 w-10 flex-none items-center justify-center rounded-full bg-white ring-1 ring-zinc-900/5 dark:border dark:border-zinc-700/50 dark:bg-zinc-800 dark:ring-0">
          <Image
            src={cdnImageSrc(
              urlForImage(icon)?.size(100, 100).auto('format').url(),
              { width: 100, quality: 80 }
            )}
            alt=""
            width={32}
            height={32}
            sizes="32px"
            className="h-8 w-8 rounded-full"
            loading="lazy"
            unoptimized
          />
        </div>
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
          <h3 data-slot="card-title" className="min-w-0 flex-auto text-base font-bold wrap-anywhere text-zinc-800 dark:text-zinc-100">
            {name}
          </h3>
          {badge ? (
            <Badge variant={badgeVariant}>
              {badge}
            </Badge>
          ) : null}
        </div>
      </div>
      <CardDescription data-slot="card-description" className="relative z-10 leading-relaxed wrap-anywhere">
        {description}
      </CardDescription>
      <div data-slot="card-footer" className="relative z-10 mt-auto flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-zinc-100 pt-2 dark:border-zinc-800">
        {hostname ? (
          <span className="min-w-0 text-xs wrap-anywhere text-zinc-600 dark:text-zinc-400">{hostname}</span>
        ) : null}
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer sponsored"
          className={cn(buttonBaseStyles, buttonVariants.ghost, 'ml-auto min-h-11 whitespace-nowrap hover:text-emerald-700 dark:hover:text-emerald-400')}
        >
          <span>前往查看</span>
          <ExternalLinkIcon className="h-4 w-4 flex-none" aria-hidden="true" />
        </a>
      </div>

      <AnimatePresence>
        {isHovering && (
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-2xl shadow-[inset_0_0_12px_-7px_rgba(4,120,87,0.55)] dark:shadow-[inset_0_0_12px_-7px_rgba(52,211,153,0.55)]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            style={{
              WebkitMaskImage: maskBackground,
            }}
            exit={{ opacity: 0 }}
          />
        )}
      </AnimatePresence>
    </Card>
  )
}
