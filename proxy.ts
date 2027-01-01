import { clerkMiddleware } from '@clerk/nextjs/server'
import { type NextFetchEvent, type NextRequest, NextResponse } from 'next/server'

import { kvKeys } from '~/config/kv'
import countries from '~/lib/countries.json'
import { isProduction } from '~/lib/is-production'
import { redis } from '~/lib/redis'
import { getTrustedProxyIp } from '~/lib/trusted-proxy-ip'

export const config = {
  matcher: [
    '/((?!_next|studio|.*\\..*).*)',
    '/__clerk/:path*',
    '/admin/:path*',
    '/sign-in/:path*',
    '/sign-up/:path*',
    '/api/guestbook/:path*',
    '/api/comments/:path*',
  ],
}

const GEO_CACHE_TTL_SECONDS = 60 * 60 * 24
const IP_LOOKUP_TIMEOUT_MS = 2500

function getClientIP(req: NextRequest): string {
  const ip = getTrustedProxyIp(req) ?? '127.0.0.1'

  if (ip === '::1') {
    return '127.0.0.1'
  }

  return ip
}

/**
 * Analytics + geo lookup. Never awaited on the request path so the response
 * ships immediately; failures are swallowed on purpose.
 */
async function collectVisitor(req: NextRequest) {
  try {
    await redis.incr(kvKeys.totalPageViews)
  } catch {
    // ignore counter failures
  }

  const ip = getClientIP(req)
  if (ip === '127.0.0.1') return

  const cacheKey = `geo:${ip}`
  let country: string | undefined
  let city: string | undefined

  try {
    const cached = await redis.get<{ country: string; city: string }>(cacheKey)
    if (cached?.country) {
      country = cached.country
      city = cached.city ?? 'Unknown'
    }
  } catch {
    // ignore
  }

  if (!country) {
    try {
      const res = await fetch(`http://ip-api.com/json/${ip}`, {
        cache: 'no-store',
        signal: AbortSignal.timeout(IP_LOOKUP_TIMEOUT_MS),
      })
      if (res.ok) {
        const data = (await res.json()) as {
          countryCode?: string
          city?: string
        }
        if (data.countryCode) {
          country = data.countryCode
          city = data.city ?? 'Unknown'
          try {
            await redis.set(
              cacheKey,
              { country, city },
              { ex: GEO_CACHE_TTL_SECONDS }
            )
          } catch {
            // ignore cache write failure
          }
        }
      }
    } catch {
      // network / timeout — leave country undefined
    }
  }

  if (!country) return
  const info = countries.find((x) => x.cca2 === country)
  if (!info) return

  try {
    await redis.set(kvKeys.currentVisitor, {
      country,
      city: city ?? 'Unknown',
      flag: info.flag,
    })
  } catch {
    // ignore
  }
}

function needsClerk({ nextUrl: { pathname }, method }: NextRequest) {
  if (/^\/(__clerk|admin|sign-in|sign-up)(?:\/|$)/.test(pathname)) return true
  if (pathname === '/api/purchases') return true
  if (method === 'POST') {
    return /^\/api\/(guestbook|comments\/[^/]+)\/?$/.test(pathname)
  }
  return (
    (method === 'PATCH' || method === 'DELETE') &&
    /^\/api\/guestbook\/[^/]+\/?$/.test(pathname)
  )
}

const withClerk = clerkMiddleware()

export default async function proxy(req: NextRequest, event: NextFetchEvent) {
  const isApi = req.nextUrl.pathname.startsWith('/api/')

  if (isProduction && !isApi) {
    // Fire-and-forget: keeps middleware off the critical path.
    void collectVisitor(req)
  }

  if (req.nextUrl.pathname.startsWith('/blog/browse/c-')) {
    const segments = req.nextUrl.pathname.split('/')
    const rawCategory = segments[3]?.slice(2) ?? ''
    const rawPage = Number(segments[4])
    let decodedCategory = rawCategory
    try {
      decodedCategory = decodeURIComponent(rawCategory)
    } catch {
      decodedCategory = rawCategory
    }
    const cleanUrl = req.nextUrl.clone()
    cleanUrl.pathname = '/blog'
    cleanUrl.search = ''
    if (decodedCategory) cleanUrl.searchParams.set('category', decodedCategory)
    if (Number.isSafeInteger(rawPage) && rawPage > 1) {
      cleanUrl.searchParams.set('page', String(rawPage))
    }
    return NextResponse.redirect(cleanUrl, 308)
  }

  if (req.nextUrl.pathname === '/blog') {
    const category = req.nextUrl.searchParams.get('category')?.trim() || ''
    const query = req.nextUrl.searchParams.get('q')?.trim() || ''
    const sort = req.nextUrl.searchParams.get('sort') === 'updated' ? 'updated' : 'latest'
    const requested = Number(req.nextUrl.searchParams.get('page'))
    const page = Number.isSafeInteger(requested) && requested > 0 ? requested : 1

    if (query || sort === 'updated' || category.includes('/')) {
      const destination = req.nextUrl.clone()
      destination.pathname = '/blog/browse/search'
      return NextResponse.rewrite(destination)
    }

    if (category || page > 1) {
      // ISR 按路径缓存，让分页与分类各自生成，浏览器仍显示原查询地址。
      const destination = req.nextUrl.clone()
      destination.pathname = `/blog/browse/c-${encodeURIComponent(category)}/${page}`
      destination.searchParams.delete('category')
      destination.searchParams.delete('page')
      destination.searchParams.delete('q')
      destination.searchParams.delete('sort')
      return NextResponse.rewrite(destination)
    }
  }

  if (!needsClerk(req)) return NextResponse.next()
  const response = await withClerk(req, event)
  // Clerk 在回调后追加响应头，保留供服务端鉴权使用的内部请求头。
  if (response) response.headers.delete('x-clerk-auth-reason')
  return response
}
