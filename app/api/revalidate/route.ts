import { revalidatePath, revalidateTag } from 'next/cache'
import { type NextRequest, NextResponse } from 'next/server'

import { env } from '~/env.mjs'

/**
 * On-demand ISR revalidation for Sanity publish.
 *
 * Sanity Manage → API → Webhooks → Create webhook:
 *   URL: https://reidliao.dev/api/revalidate
 *   Trigger: Create + Update + Delete
 *   Filter: _type in ["post", "category", "settings", "project", "donor", "offerSupplier", "resource", "friendLink"]
 *   Projection: {_type, "slug": slug.current}
 *   HTTP headers: x-revalidate-secret: <REVALIDATE_SECRET>
 *   Drafts: OFF
 *
 * Manual test:
 *   curl -X POST "https://reidliao.dev/api/revalidate?secret=..." -H "Content-Type: application/json" -d '{"slug":"your-post"}'
 */
export async function POST(req: NextRequest) {
  const secret =
    req.nextUrl.searchParams.get('secret') ||
    req.headers.get('x-revalidate-secret')

  if (!env.REVALIDATE_SECRET || secret !== env.REVALIDATE_SECRET) {
    return NextResponse.json({ message: 'Invalid secret' }, { status: 401 })
  }

  let slug =
    req.nextUrl.searchParams.get('slug') ||
    req.nextUrl.searchParams.get('path') ||
    ''
  let isResourceUpdate = false

  try {
    const body = (await req.json()) as {
      _type?: string
      slug?: string | { current?: string }
      path?: string
    }
    if (body._type === 'resource') {
      isResourceUpdate = true
      slug = '/resources'
    } else if (body._type === 'friendLink') {
      slug = '/links'
    } else if (body._type === 'category') {
      slug = ''
    } else if (!slug) {
      if (typeof body.slug === 'string') slug = body.slug
      else if (body.slug?.current) slug = body.slug.current
      else if (body.path) slug = body.path
    }
  } catch {
    // no JSON body — query params only
  }

  revalidateTag('posts', { expire: 0 })
  revalidateTag('settings', { expire: 0 })
  revalidateTag('donors', { expire: 0 })
  revalidateTag('friend-links', { expire: 0 })
  revalidatePath('/')
  revalidatePath('/blog')
  revalidatePath('/donate')
  revalidatePath('/links')
  revalidatePath('/feed.xml')
  revalidatePath('/feed')
  revalidatePath('/rss')

  const revalidated: string[] = [
    '/',
    '/blog',
    '/donate',
    '/links',
    '/feed.xml',
    'tag:posts',
    'tag:settings',
    'tag:donors',
    'tag:friend-links',
  ]

  if (isResourceUpdate) {
    revalidateTag('resources', { expire: 0 })
    revalidatePath('/resources')
    revalidated.push('tag:resources', '/resources')
  } else if (slug) {
    if (slug.startsWith('/')) {
      if (slug === '/resources') {
        revalidateTag('resources', { expire: 0 })
        revalidated.push('tag:resources')
      }
      revalidatePath(slug)
      revalidated.push(slug)
    } else {
      revalidateTag(`post:${slug}`, { expire: 0 })
      revalidatePath(`/blog/${slug}`)
      revalidated.push(`/blog/${slug}`, `tag:post:${slug}`)
    }
  }

  return NextResponse.json({
    revalidated: true,
    paths: revalidated,
    now: Date.now(),
  })
}
