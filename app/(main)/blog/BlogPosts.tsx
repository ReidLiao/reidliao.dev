import { PencilSwooshIcon } from '~/assets'
import { getLatestBlogPosts } from '~/sanity/queries'
import { type Post } from '~/sanity/schemas/post'

import { BlogPostCard } from './BlogPostCard'
import { LivePostMetricsProvider } from './LivePostMetrics'

export async function BlogPosts({
  posts: inputPosts,
  limit = 5,
  showEmptyState = false,
  headingAs = 'h2',
  priorityCount = 0,
}: {
  posts?: Post[]
  limit?: number
  showEmptyState?: boolean
  headingAs?: 'h2' | 'h3'
  priorityCount?: number
}) {
  const posts = inputPosts ?? (await getLatestBlogPosts({ limit, forDisplay: true })) ?? []

  if (posts.length === 0) {
    if (inputPosts !== undefined && !showEmptyState) return null
    return (
      <div className="col-span-full flex flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-200 py-16 text-center dark:border-zinc-800">
        <PencilSwooshIcon
          aria-hidden="true"
          className="h-8 w-8 text-zinc-400 dark:text-zinc-500"
        />
        <p className="mt-4 text-sm text-zinc-600 dark:text-zinc-400">
          还没有文章，敬请期待。
        </p>
      </div>
    )
  }

  return (
    <LivePostMetricsProvider postIds={posts.map(({ _id }) => _id)}>
      {posts.map((post, index) => (
        <BlogPostCard
          post={post}
          key={post._id}
          headingAs={headingAs}
          priority={index < priorityCount}
        />
      ))}
    </LivePostMetricsProvider>
  )
}
