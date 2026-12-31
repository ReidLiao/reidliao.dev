'use client'

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Check, ChevronDown, Copy } from 'lucide-react'
import React, { useMemo, useState } from 'react'

import { Badge } from '~/components/shadcn/badge'
import type { ChangelogEntry } from '~/lib/site-changelog'
import { cn } from '~/lib/utils'

export function AboutHeroReveal({
  children,
  className,
  delay = 0,
}: {
  children: React.ReactNode
  className?: string
  delay?: number
}) {
  const reduceMotion = useReducedMotion()

  if (reduceMotion) {
    return <div className={className}>{children}</div>
  }

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.36,
        delay,
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      {children}
    </motion.div>
  )
}

type ChangelogFilter = 'all' | 'release' | 'update'

const filterTabs: readonly { id: ChangelogFilter; label: string }[] = [
  { id: 'all', label: '全部记录' },
  { id: 'update', label: '近期迭代' },
  { id: 'release', label: '正式版本' },
]

function ChangelogRow({
  entry,
  isLatest,
}: {
  entry: ChangelogEntry
  isLatest: boolean
}) {
  const tags = entry.highlights?.slice(0, 3) ?? []

  return (
    <li className="relative pl-6 md:grid md:grid-cols-[164px_minmax(0,1fr)] md:gap-x-10 md:pl-0">
      {/* 移动端时间线节点 */}
      <span
        aria-hidden="true"
        className={cn(
          'absolute top-2 -left-[5.5px] size-2.5 rounded-full border-2 md:hidden',
          isLatest
            ? 'border-emerald-700 bg-lime-400 shadow-[0_0_0_3px_rgba(4,120,87,0.14)] dark:border-emerald-400 dark:bg-lime-400 dark:shadow-[0_0_0_3px_rgba(52,211,153,0.18)]'
            : entry.version
              ? 'border-emerald-700 bg-zinc-50 dark:border-emerald-400 dark:bg-zinc-950'
              : 'border-zinc-300 bg-zinc-50 dark:border-zinc-600 dark:bg-zinc-950'
        )}
      />

      {/* 左栏：加粗日期与统一黑底版本徽标 */}
      <div className="flex flex-wrap items-center gap-2.5 md:flex-col md:items-end md:gap-2 md:pt-0.5 md:text-right">
        <time
          dateTime={entry.date}
          className="font-mono text-sm font-bold tracking-wide tabular-nums text-zinc-900 dark:text-zinc-100"
        >
          {entry.date}
        </time>
        {entry.version ? (
          <Badge
            variant="version"
            className="border-zinc-900 bg-zinc-950 px-2.5 py-0.5 font-mono text-[11px] font-semibold tracking-tight text-white ring-zinc-900/20 dark:border-zinc-700 dark:bg-black dark:text-zinc-100 dark:ring-white/15"
          >
            {entry.version}
          </Badge>
        ) : entry.kind === 'update' ? (
          <Badge
            variant="default"
            className="border-emerald-700/15 bg-emerald-700/10 px-2.5 py-0.5 text-emerald-800 dark:border-emerald-400/20 dark:bg-emerald-400/10 dark:text-emerald-300"
          >
            近期迭代
          </Badge>
        ) : (
          <Badge variant="secondary" className="px-2.5 py-0.5 text-[11px]">
            里程碑
          </Badge>
        )}
      </div>

      {/* 右栏：标题、宽松正文与最多 3 个标签 */}
      <div className="relative mt-3 min-w-0 md:mt-0 md:border-l md:border-zinc-200/80 md:pl-10 md:dark:border-zinc-800">
        {/* 桌面端时间线节点 */}
        <span
          aria-hidden="true"
          className={cn(
            'absolute top-2 -left-[5.5px] hidden size-2.5 rounded-full border-2 md:block',
            isLatest
              ? 'border-emerald-700 bg-lime-400 shadow-[0_0_0_4px_rgba(4,120,87,0.14)] dark:border-emerald-400 dark:bg-lime-400 dark:shadow-[0_0_0_4px_rgba(52,211,153,0.18)]'
              : entry.version
                ? 'border-emerald-700 bg-zinc-50 dark:border-emerald-400 dark:bg-zinc-950'
                : 'border-zinc-300 bg-zinc-50 dark:border-zinc-600 dark:bg-zinc-950'
          )}
        />

        <div className="flex flex-wrap items-center gap-2.5">
          <h3 className="text-base leading-snug font-semibold text-zinc-900 sm:text-[17px] dark:text-zinc-100">
            {entry.title}
          </h3>
          {isLatest ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-lime-500/15 px-2.5 py-0.5 font-mono text-[11px] font-medium text-emerald-800 ring-1 ring-lime-600/25 dark:bg-lime-400/10 dark:text-lime-300 dark:ring-lime-400/25">
              <span
                aria-hidden="true"
                className="size-1.5 rounded-full bg-emerald-700 motion-safe:animate-pulse dark:bg-lime-400"
              />
              最新
            </span>
          ) : null}
        </div>

        <p className="mt-2.5 max-w-3xl text-[15px] leading-[1.85] text-zinc-600 dark:text-zinc-400">
          {entry.detail}
        </p>

        {tags.length > 0 ? (
          <ul className="mt-3.5 flex flex-wrap gap-2" aria-label="主要改动">
            {tags.map((item) => (
              <li
                key={item}
                className="rounded-lg border border-zinc-200/85 bg-zinc-50 px-2.5 py-1 text-xs text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900/75 dark:text-zinc-300"
              >
                {item}
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </li>
  )
}

export function AboutChangelogTimeline({
  entries,
}: {
  entries: readonly ChangelogEntry[]
}) {
  const [filter, setFilter] = useState<ChangelogFilter>('all')
  const [showEarly, setShowEarly] = useState(false)
  const reduceMotion = useReducedMotion()

  const counts = useMemo(
    () => ({
      all: entries.length,
      update: entries.filter((e) => e.kind === 'update').length,
      release: entries.filter((e) => e.kind === 'release').length,
    }),
    [entries]
  )

  const { primaryEntries, earlyEntries } = useMemo(() => {
    if (filter === 'all') {
      return {
        primaryEntries: entries.filter((e) => e.kind !== 'milestone'),
        earlyEntries: entries.filter((e) => e.kind === 'milestone'),
      }
    }
    return {
      primaryEntries: entries.filter((e) => e.kind === filter),
      earlyEntries: [] as ChangelogEntry[],
    }
  }, [entries, filter])

  const latestKey = `${entries[0]?.date}-${entries[0]?.title}`

  return (
    <div className="min-w-0">
      {/* 筛选栏：带滑动指示器 */}
      <div
        role="tablist"
        aria-label="更新记录筛选"
        className="inline-flex max-w-full flex-wrap items-center gap-1 rounded-xl border border-zinc-200/90 bg-zinc-100/70 p-1 dark:border-zinc-800 dark:bg-zinc-900/80"
      >
        {filterTabs.map((tab) => {
          const active = filter === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setFilter(tab.id)}
              className={cn(
                'relative inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors sm:text-[13px]',
                active
                  ? 'text-emerald-800 dark:text-emerald-300'
                  : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
              )}
            >
              {active ? (
                <motion.span
                  layoutId="about-changelog-filter-pill"
                  transition={
                    reduceMotion
                      ? { duration: 0 }
                      : { type: 'spring', stiffness: 380, damping: 30 }
                  }
                  className="absolute inset-0 rounded-lg bg-white shadow-xs ring-1 ring-emerald-700/15 dark:bg-zinc-800 dark:ring-emerald-400/25"
                />
              ) : null}
              <span className="relative z-10">{tab.label}</span>
              <span
                className={cn(
                  'relative z-10 font-mono text-[11px] tabular-nums',
                  active
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-zinc-400 dark:text-zinc-500'
                )}
              >
                {counts[tab.id]}
              </span>
            </button>
          )
        })}
      </div>

      {/* 主时间线列表 */}
      <ol className="mt-10 space-y-9 border-l border-zinc-200/90 md:space-y-11 md:border-l-0 dark:border-zinc-800">
        {primaryEntries.map((entry) => {
          const key = `${entry.date}-${entry.title}`
          return (
            <ChangelogRow
              key={key}
              entry={entry}
              isLatest={key === latestKey}
            />
          )
        })}
      </ol>

      {/* 早期建站里程碑（2026-04 ~ 2026-07）平滑展开 */}
      {earlyEntries.length > 0 ? (
        <div className="mt-10">
          <div className="md:pl-[204px]">
            <button
              type="button"
              aria-expanded={showEarly}
              onClick={() => setShowEarly((prev) => !prev)}
              className="group inline-flex min-h-10 items-center gap-2 rounded-xl border border-zinc-200/90 bg-white/80 px-4 py-2 text-xs font-medium text-zinc-700 transition hover:border-emerald-700/40 hover:text-emerald-700 active:scale-[0.98] dark:border-zinc-800 dark:bg-zinc-900/70 dark:text-zinc-300 dark:hover:border-emerald-400/40 dark:hover:text-emerald-400"
            >
              <span>
                {showEarly
                  ? '收起早期筹备与上线记录'
                  : `展开早期筹备与上线记录（${earlyEntries.length} 条 · 2026-04 – 2026-07）`}
              </span>
              <ChevronDown
                aria-hidden="true"
                className={cn(
                  'size-3.5 text-zinc-400 transition-transform duration-200 group-hover:text-emerald-700 dark:group-hover:text-emerald-400',
                  showEarly && 'rotate-180'
                )}
              />
            </button>
          </div>

          <AnimatePresence initial={false}>
            {showEarly ? (
              <motion.div
                initial={reduceMotion ? false : { opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={reduceMotion ? undefined : { opacity: 0, height: 0 }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className="overflow-hidden"
              >
                <ol className="mt-9 space-y-8 border-l border-zinc-200/80 md:space-y-10 md:border-l-0 dark:border-zinc-800">
                  {earlyEntries.map((entry) => (
                    <ChangelogRow
                      key={`${entry.date}-${entry.title}`}
                      entry={entry}
                      isLatest={false}
                    />
                  ))}
                </ol>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      ) : null}
    </div>
  )
}

export function CopyEmailButton({ email }: { email: string }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(email)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2200)
    } catch {
      setCopied(false)
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-zinc-200/90 bg-zinc-50 px-3 py-1.5 font-mono text-xs text-zinc-700 transition hover:border-emerald-700/40 hover:text-emerald-700 active:scale-[0.98] dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-emerald-400/40 dark:hover:text-emerald-400"
      aria-label={`复制邮箱地址 ${email}`}
    >
      {copied ? (
        <>
          <Check
            aria-hidden="true"
            className="size-3.5 text-emerald-700 dark:text-emerald-400"
          />
          <span className="text-emerald-700 dark:text-emerald-400">
            已复制：{email}
          </span>
        </>
      ) : (
        <>
          <Copy aria-hidden="true" className="size-3.5 text-zinc-400" />
          <span>复制邮箱</span>
        </>
      )}
    </button>
  )
}
