'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import React from 'react'

import { BlogPostMobileTOC } from '~/app/(main)/blog/BlogPostMobileTOC'
import { BlogPostStateLoader } from '~/app/(main)/blog/BlogPostStateLoader'
import { BlogReactions } from '~/app/(main)/blog/BlogReactions'
import { BlogReadingProgress } from '~/app/(main)/blog/BlogReadingProgress'
import {
  CalendarIcon,
  CursorClickIcon,
  HourglassIcon,
  NewCommentIcon,
  PencilSwooshIcon,
  ScriptIcon,
  UTurnLeftIcon,
} from '~/assets'
import { ClientOnly } from '~/components/ClientOnly'
import { PostAuthorBadge } from '~/components/PostAuthorBadge'
import { Prose } from '~/components/Prose'
import { ResponsiveSanityImage } from '~/components/ResponsiveSanityImage'
import { Button } from '~/components/shadcn/button'
import { Container } from '~/components/ui/Container'
import { WechatSubscribe } from '~/components/WechatSubscribe'
import { formatPostDate, hasMeaningfulUpdate } from '~/lib/post-dates'
import { type PostDetail } from '~/sanity/schemas/post'

import { BlogPostCard } from './BlogPostCard'
import { BlogPostTableOfContents } from './BlogPostTableOfContents'
import { LivePostViewCount, useLivePostMetrics } from './LivePostMetrics'

export function BlogPostPage({
  post,
  publishedDate,
  children,
}: {
  post: Omit<PostDetail, 'body'>
  publishedDate: string
  children: React.ReactNode
}) {
  const postMetrics = useLivePostMetrics(post._id)
  const updatedDate = post.updatedAt
    ? formatPostDate(post.updatedAt)
    : undefined
  const showUpdated =
    hasMeaningfulUpdate(post.publishedAt, post.updatedAt) &&
    Boolean(updatedDate && publishedDate !== updatedDate)

  return (
    <>
      <BlogReadingProgress />
      <Container className="mt-16 lg:mt-32">
      <div className="w-full md:flex md:justify-between xl:relative">
        <aside className="hidden w-[160px] shrink-0 lg:block">
          <div className="sticky top-2 pt-20">
            <BlogPostTableOfContents headings={post.headings} />
          </div>
        </aside>
        <div className="min-w-0 max-w-2xl md:flex-1 md:shrink-0">
          <Button
            asChild
            size="auto"
            variant="secondary"
            className="group mb-8 flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-md shadow-zinc-800/5 ring-1 ring-zinc-900/5 transition dark:border dark:border-zinc-700/50 dark:bg-zinc-800 dark:ring-0 dark:ring-white/10 dark:hover:border-zinc-700 dark:hover:ring-white/20 lg:absolute lg:-left-5 lg:-mt-2 lg:mb-0 xl:-top-1.5 xl:left-0 xl:mt-0"
          >
            <Link href="/blog" aria-label="返回博客页面">
              <UTurnLeftIcon className="h-8 w-8 stroke-zinc-500 transition group-hover:stroke-zinc-700 dark:stroke-zinc-500 dark:group-hover:stroke-zinc-400" />
            </Link>
          </Button>
          <article data-postid={post._id}>
            <header className="relative flex flex-col items-center pb-5">
              <motion.div
                className="relative mb-7 aspect-[240/135] w-full md:mb-12 md:w-[120%]"
                initial={{ opacity: 0, scale: 0.96, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{
                  duration: 0.35,
                  type: 'spring',
                  stiffness: 120,
                  damping: 20,
                }}
              >
                <div className="absolute z-0 hidden aspect-[240/135] w-full blur-xl saturate-150 after:absolute after:inset-0 after:hidden after:bg-white/50 dark:after:bg-black/70 md:block md:after:block">
                  <ResponsiveSanityImage
                    src={post.mainImage.asset.url}
                    variant="cover"
                    quality={80}
                    alt=""
                    className="select-none"
                    fill
                    sizes="(min-width: 768px) 806px, calc(100vw - 32px)"
                    loading="lazy"
                    aria-hidden={true}
                  />
                </div>
                <ResponsiveSanityImage
                  src={post.mainImage.asset.url}
                  variant="cover"
                  quality={80}
                  alt={post.mainImage.alt?.trim() || post.title}
                  className="select-none rounded-2xl object-cover ring-1 ring-zinc-900/5 transition dark:ring-0 dark:ring-white/10 dark:hover:ring-white/20 md:rounded-3xl"
                  placeholder="blur"
                  blurDataURL={post.mainImage.asset.lqip}
                  fill
                  sizes="(min-width: 768px) 806px, calc(100vw - 32px)"
                  loading="eager"
                  fetchPriority="high"
                />
                <PostAuthorBadge size="lg" priority />
              </motion.div>
              <motion.div
                className="flex w-full flex-wrap items-center gap-x-4 gap-y-2 text-sm font-medium text-zinc-600 dark:text-zinc-400"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.15,
                  type: 'spring',
                  stiffness: 150,
                  damping: 20,
                  delay: 0.1,
                }}
              >
                <time
                  dateTime={post.publishedAt}
                  className="flex items-center space-x-1.5"
                >
                  <CalendarIcon />
                  <span>{publishedDate}</span>
                </time>
                {showUpdated && post.updatedAt ? (
                  <time
                    dateTime={post.updatedAt}
                    className="inline-flex items-center gap-1.5 rounded-full bg-emerald-700/10 px-2.5 py-1 text-xs font-medium text-emerald-700 ring-1 ring-emerald-700/20 dark:bg-emerald-400/10 dark:text-emerald-400 dark:ring-emerald-400/20"
                    title="最近更新"
                  >
                    <PencilSwooshIcon className="h-4 w-4" />
                    <span>更新于 {updatedDate}</span>
                  </time>
                ) : null}
                <span className="inline-flex items-center gap-1.5">
                  <ScriptIcon />
                  <span>{post.categories?.join(', ')}</span>
                </span>
              </motion.div>
              <motion.h1
                className="mt-6 w-full text-4xl font-bold tracking-tight text-zinc-800 dark:text-zinc-100 sm:text-5xl"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.2,
                  type: 'spring',
                  stiffness: 150,
                  damping: 30,
                  delay: 0.2,
                }}
              >
                <span style={{ textWrap: 'balance' }}>{post.title}</span>
              </motion.h1>
              <motion.p
                className="my-5 w-full text-sm font-medium text-zinc-500 dark:text-zinc-400"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.2,
                  type: 'spring',
                  stiffness: 150,
                  damping: 20,
                  delay: 0.23,
                }}
              >
                {post.description}
              </motion.p>
              <motion.div
                className="flex w-full items-center space-x-4 text-sm font-medium text-zinc-600 dark:text-zinc-300"
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.15,
                  type: 'spring',
                  stiffness: 150,
                  damping: 20,
                  delay: 0.255,
                }}
              >
                <span
                  className="inline-flex items-center space-x-1.5"
                  title={postMetrics?.views.toString()}
                >
                  <CursorClickIcon />
                  <span>
                    <LivePostViewCount postId={post._id} />次点击
                  </span>
                </span>

                <span className="inline-flex items-center space-x-1.5">
                  <HourglassIcon />
                  <span>{post.readingTime.toFixed(0)}分钟阅读</span>
                </span>
              </motion.div>
              <p className="mt-4 w-full text-xs text-zinc-600 dark:text-zinc-400">
                <span className="hidden md:inline">
                  提示：将鼠标移到段落旁，可针对该段留言讨论。
                </span>
                <span className="md:hidden">
                  提示：点击段落旁的{' '}
                  <NewCommentIcon className="inline h-3.5 w-3.5 -translate-y-px align-middle" />{' '}
                  图标，可针对该段留言讨论。
                </span>
              </p>
            </header>
            <BlogPostMobileTOC headings={post.headings} />
            <Prose className="article-body mt-8">
              {children}
            </Prose>

            <WechatSubscribe className="mt-12 xl:w-[calc(var(--container-5xl)*2/3)]" />
          </article>
        </div>
        <aside className="hidden w-[90px] shrink-0 lg:block">
          <div className="sticky top-2 flex justify-end pt-20">
            <BlogReactions
              _id={post._id}
              mood={post.mood}
              reactions={postMetrics?.reactions}
            />
          </div>
        </aside>
      </div>

      {post.related && post.related.length > 0 ? (
        <section className="mb-12 mt-32">
          <h2 className="mb-6 flex items-center justify-center text-lg font-bold text-zinc-900 dark:text-zinc-100">
            <PencilSwooshIcon aria-hidden="true" className="h-5 w-5 flex-none" />
            <span className="ml-2">相关文章</span>
          </h2>

          <div className="mt-6 grid grid-cols-1 justify-center gap-6 md:grid-cols-[repeat(auto-fit,75%)] lg:grid-cols-[repeat(auto-fit,45%)] lg:gap-8">
            {post.related.map((post) => (
              <BlogPostCard
                post={post}
                key={post._id}
                headingAs="h3"
              />
            ))}
          </div>
        </section>
      ) : null}

      <ClientOnly>
        <BlogPostStateLoader postId={post._id} />
      </ClientOnly>
    </Container>
    </>
  )
}
