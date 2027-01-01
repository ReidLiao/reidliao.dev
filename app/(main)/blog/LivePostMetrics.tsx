'use client'

import React from 'react'

import { prettifyNumber } from '~/lib/math'

type PostMetrics = {
  views: number
  reactions: number[]
}

type PostMetricsResponse = {
  posts: Record<string, PostMetrics>
}

type MetricsStatus = 'loading' | 'loaded' | 'error'

type PostMetricsContextValue = {
  posts: Record<string, PostMetrics>
  status: MetricsStatus
}

const PostMetricsContext = React.createContext<PostMetricsContextValue | null>(
  null
)

export function LivePostMetricsProvider({
  postIds,
  incrementPostId,
  children,
}: {
  postIds: string[]
  incrementPostId?: string
  children: React.ReactNode
}) {
  const idsKey = [...new Set(postIds)].join(',')
  const stablePostIds = React.useMemo(
    () => (idsKey ? idsKey.split(',') : []),
    [idsKey]
  )
  const [state, setState] = React.useState<PostMetricsContextValue>({
    posts: {},
    status: stablePostIds.length ? 'loading' : 'loaded',
  })

  React.useEffect(() => {
    if (!stablePostIds.length) {
      setState({ posts: {}, status: 'loaded' })
      return
    }

    const controller = new AbortController()
    setState({ posts: {}, status: 'loading' })

    const requestId = window.setTimeout(() => {
      void fetch('/api/live-post-metrics', {
        method: 'POST',
        cache: 'no-store',
        signal: controller.signal,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          postIds: stablePostIds,
          incrementPostId,
        }),
      })
        .then(async (response) => {
          if (!response.ok) return null
          return (await response.json()) as PostMetricsResponse
        })
        .then((data) => {
          if (controller.signal.aborted) return
          if (data) {
            setState({ posts: data.posts, status: 'loaded' })
          } else {
            setState({ posts: {}, status: 'error' })
          }
        })
        .catch(() => {
          if (controller.signal.aborted) return
          setState({ posts: {}, status: 'error' })
        })
    }, 0)

    return () => {
      window.clearTimeout(requestId)
      controller.abort()
    }
  }, [idsKey, incrementPostId, stablePostIds])

  return (
    <PostMetricsContext.Provider value={state}>
      {children}
    </PostMetricsContext.Provider>
  )
}

export function useLivePostMetrics(postId: string) {
  return React.useContext(PostMetricsContext)?.posts[postId]
}

export function LivePostViewCount({
  postId,
  srSuffix,
}: {
  postId: string
  srSuffix?: string
}) {
  const context = React.useContext(PostMetricsContext)

  if (!context || context.status === 'loading') {
    return (
      <span
        aria-hidden="true"
        className="inline-block h-3.5 w-6 animate-pulse rounded bg-zinc-200/80 align-middle dark:bg-zinc-800"
      />
    )
  }

  const metrics = context.posts[postId]
  if (context.status === 'error' || metrics === undefined) {
    return (
      <>
        <span aria-hidden="true">—</span>
        <span className="sr-only">浏览量暂不可用</span>
      </>
    )
  }

  return (
    <span className="tabular-nums">
      {prettifyNumber(metrics.views, true)}
      {srSuffix ? <span className="sr-only">{srSuffix}</span> : null}
    </span>
  )
}
