'use client'

import { clsxm } from '@zolplay/utils'
import Image from 'next/image'
import Link, { type LinkProps } from 'next/link'
import React from 'react'

import { ExternalLinkIcon } from '~/assets'

const hostsThatNeedInvertedFavicons = ['github.com']

function isUnsafeHref(href: string) {
  const trimmed = href.trim()
  return !trimmed || /^(javascript|data|vbscript):/i.test(trimmed)
}

function parseHttpUrl(href: string): URL | null {
  if (!/^https?:\/\//i.test(href)) {
    return null
  }
  try {
    return new URL(href)
  } catch {
    return null
  }
}

type RichLinkProps = LinkProps &
  React.ComponentPropsWithoutRef<'a'> & {
    children: React.ReactNode
  } & {
    favicon?: boolean
    faviconUrl?: string
    faviconClassName?: string
  }
export const RichLink = React.forwardRef<HTMLAnchorElement, RichLinkProps>(
  (
    {
      children,
      href,
      favicon = true,
      faviconUrl,
      faviconClassName,
      className,
      ...props
    },
    ref
  ) => {
    const safeHref = typeof href === 'string' ? href.trim() : ''
    const parsedUrl = React.useMemo(() => parseHttpUrl(safeHref), [safeHref])
    const hrefHost = parsedUrl?.host ?? ''
    const [failedFaviconUrl, setFailedFaviconUrl] = React.useState<string | null>(
      null
    )
    const resolvedFaviconUrl = React.useMemo(() => {
      if (faviconUrl) {
        return faviconUrl
      }

      return parsedUrl
        ? `/api/favicon?url=${encodeURIComponent(safeHref)}`
        : null
    }, [faviconUrl, parsedUrl, safeHref])

    if (isUnsafeHref(safeHref)) {
      return <span className={className}>{children}</span>
    }

    // if it's a relative or non-http link, use a fallback Link without URL parsing
    if (!parsedUrl) {
      return (
        <Link href={safeHref} className={className} ref={ref} {...props}>
          {children}
        </Link>
      )
    }

    return (
      <Link
        ref={ref}
        href={safeHref}
        className={clsxm(
          'inline-flex place-items-baseline items-baseline gap-0.5 pr-0.5 text-[0.95em] leading-none',
          className
        )}
        rel="noopener noreferrer"
        target="_blank"
        {...props}
      >
        {favicon &&
          resolvedFaviconUrl &&
          failedFaviconUrl !== resolvedFaviconUrl && (
          <span
            className={clsxm(
              'mr-px inline-flex translate-y-0.5',
              (faviconUrl?.includes('github') ||
                (!faviconUrl &&
                  hostsThatNeedInvertedFavicons.includes(hrefHost))) &&
                'dark:invert'
            )}
          >
            <Image
              src={resolvedFaviconUrl}
              alt=""
              aria-hidden="true"
              className={clsxm(
                'inline h-4 w-4 rounded-xs object-cover',
                faviconClassName
              )}
              width={16}
              height={16}
              sizes="16px"
              loading="lazy"
              unoptimized
              priority={false}
              onError={() => setFailedFaviconUrl(resolvedFaviconUrl)}
            />
          </span>
        )}

        {children}
        {resolvedFaviconUrl && (
          <ExternalLinkIcon
            width="0.95em"
            height="0.95em"
            className="inline-block translate-y-0.5"
            aria-hidden="true"
          />
        )}
      </Link>
    )
  }
)
RichLink.displayName = 'RichLink'
