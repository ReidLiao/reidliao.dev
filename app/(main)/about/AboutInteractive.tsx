'use client'

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Check, ChevronDown, Copy } from 'lucide-react'
import React, { useEffect, useId, useMemo, useRef, useState } from 'react'

import { Badge } from '~/components/shadcn/badge'
import { cn } from '~/lib/utils'
import type { ChangelogEntry } from '~/sanity/queries'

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
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.32,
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
  const versionLabel = entry.kind === 'release' ? entry.version?.trim() : ''

  return (
    <li className="relative pl-5 md:grid md:grid-cols-[148px_minmax(0,1fr)] md:gap-x-8 md:pl-0">
      {/* 移动端时间线节点 */}
      <span
        aria-hidden="true"
        className={cn(
          'absolute top-[7px] -left-[5.5px] size-2.5 rounded-full border-2 md:hidden',
          isLatest
            ? 'border-emerald-700 bg-lime-400 dark:border-emerald-400 dark:bg-lime-400'
            : versionLabel
              ? 'border-emerald-700 bg-zinc-50 dark:border-emerald-400 dark:bg-zinc-950'
              : 'border-zinc-300 bg-zinc-50 dark:border-zinc-600 dark:bg-zinc-950'
        )}
      />

      {/* 左栏：日期与类型徽标 */}
      <div className="flex flex-wrap items-center gap-2 md:flex-col md:items-end md:gap-1.5 md:pt-0.5 md:text-right">
        <time
          dateTime={entry.date}
          className="font-mono text-xs font-semibold tracking-wide tabular-nums text-zinc-900 sm:text-sm dark:text-zinc-100"
        >
          {entry.date}
        </time>
        {versionLabel ? (
          <Badge variant="version" className="font-mono tabular-nums">
            {versionLabel}
          </Badge>
        ) : entry.kind === 'update' ? (
          <Badge variant="default">近期迭代</Badge>
        ) : (
          <Badge variant="secondary">里程碑</Badge>
        )}
      </div>

      {/* 右栏：标题、正文与改动标签 */}
      <div className="relative mt-2.5 min-w-0 md:mt-0 md:border-l md:border-zinc-200/80 md:pl-8 md:dark:border-zinc-800">
        {/* 桌面端时间线节点 */}
        <span
          aria-hidden="true"
          className={cn(
            'absolute top-[7px] -left-[5.5px] hidden size-2.5 rounded-full border-2 md:block',
            isLatest
              ? 'border-emerald-700 bg-lime-400 dark:border-emerald-400 dark:bg-lime-400'
              : versionLabel
                ? 'border-emerald-700 bg-zinc-50 dark:border-emerald-400 dark:bg-zinc-950'
                : 'border-zinc-300 bg-zinc-50 dark:border-zinc-600 dark:bg-zinc-950'
          )}
        />

        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-base leading-snug font-semibold text-balance text-zinc-900 dark:text-zinc-100">
            {entry.title}
          </h3>
          {isLatest ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-700/10 px-2 py-0.5 font-mono text-[11px] font-medium text-emerald-700 ring-1 ring-emerald-700/20 dark:bg-emerald-400/10 dark:text-emerald-300 dark:ring-emerald-400/25">
              <span
                aria-hidden="true"
                className="size-1.5 rounded-full bg-emerald-700 motion-safe:animate-pulse dark:bg-emerald-400"
              />
              最新
            </span>
          ) : null}
        </div>

        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-pretty text-zinc-600 dark:text-zinc-400">
          {entry.detail}
        </p>

        {tags.length > 0 ? (
          <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="主要改动">
            {tags.map((item) => (
              <li
                key={item}
                className="rounded-md border border-zinc-200/90 bg-zinc-50 px-2 py-0.5 text-xs text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900/80 dark:text-zinc-300"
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
  const earlyListId = useId()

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

  const latestId = entries[0]?._id
  const earlyRange =
    earlyEntries.length > 0
      ? `${earlyEntries[earlyEntries.length - 1]?.date} – ${earlyEntries[0]?.date}`
      : ''

  if (entries.length === 0) {
    return (
      <div className="rounded-2xl border border-zinc-200 bg-white/80 px-5 py-6 text-sm text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900/60 dark:text-zinc-400">
        暂未加载到更新记录，请稍后刷新重试。
      </div>
    )
  }

  return (
    <div className="min-w-0">
      {/* 筛选栏 + 展开状态提示 */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="group"
          aria-label="按类型筛选更新记录"
          className="inline-flex max-w-full flex-wrap items-center gap-1 rounded-xl border border-zinc-200 bg-zinc-100/80 p-1 dark:border-zinc-800 dark:bg-zinc-900/80"
        >
          {filterTabs.map((tab) => {
            const active = filter === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(tab.id)}
                className={cn(
                  'relative inline-flex min-h-11 touch-manipulation items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors sm:min-h-9',
                  active
                    ? 'text-emerald-800 dark:text-emerald-300'
                    : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-300 dark:hover:text-zinc-100'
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
                      : 'text-zinc-600 dark:text-zinc-400'
                  )}
                >
                  {counts[tab.id]}
                </span>
              </button>
            )
          })}
        </div>

        {filter === 'all' && earlyEntries.length > 0 ? (
          <p className="text-xs text-zinc-600 dark:text-zinc-400">
            当前展示近期{' '}
            <span className="font-mono tabular-nums">
              {primaryEntries.length}
            </span>{' '}
            条，其余{' '}
            <span className="font-mono tabular-nums">
              {earlyEntries.length}
            </span>{' '}
            条早期里程碑可展开查看
          </p>
        ) : null}
      </div>

      <p className="sr-only" role="status" aria-live="polite">
        当前显示 {primaryEntries.length + (showEarly ? earlyEntries.length : 0)}{' '}
        条更新记录
      </p>

      {/* 主时间线列表 */}
      {primaryEntries.length > 0 ? (
        <ol className="mt-7 space-y-7 border-l border-zinc-200/90 md:space-y-8 md:border-l-0 dark:border-zinc-800">
          {primaryEntries.map((entry) => (
            <ChangelogRow
              key={entry._id}
              entry={entry}
              isLatest={entry._id === latestId}
            />
          ))}
        </ol>
      ) : (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-white/80 px-4 py-3.5 text-sm text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900/60 dark:text-zinc-400">
          <span>该分类下暂无更新记录。</span>
          <button
            type="button"
            onClick={() => setFilter('all')}
            className="inline-flex min-h-11 touch-manipulation items-center rounded-lg px-3 text-xs font-medium text-emerald-700 underline underline-offset-4 transition-colors hover:text-emerald-800 sm:min-h-8 dark:text-emerald-400 dark:hover:text-emerald-300"
          >
            查看全部记录
          </button>
        </div>
      )}

      {/* 早期建站里程碑平滑展开 */}
      {earlyEntries.length > 0 ? (
        <div className="mt-7">
          <div className="md:pl-[180px]">
            <button
              type="button"
              aria-expanded={showEarly}
              aria-controls={earlyListId}
              onClick={() => setShowEarly((prev) => !prev)}
              className="group inline-flex min-h-11 touch-manipulation items-center gap-2 rounded-xl border border-zinc-200 bg-white/85 px-4 py-2 text-xs font-medium text-zinc-700 transition-colors hover:border-emerald-700/45 hover:text-emerald-700 sm:min-h-9 dark:border-zinc-800 dark:bg-zinc-900/70 dark:text-zinc-300 dark:hover:border-emerald-400/45 dark:hover:text-emerald-400"
            >
              <span>
                {showEarly
                  ? '收起早期筹备与上线记录'
                  : `展开早期筹备与上线记录（${earlyEntries.length} 条 · ${earlyRange}）`}
              </span>
              <ChevronDown
                aria-hidden="true"
                className={cn(
                  'size-3.5 shrink-0 text-zinc-500 transition-transform duration-200 group-hover:text-emerald-700 dark:text-zinc-400 dark:group-hover:text-emerald-400',
                  showEarly && 'rotate-180'
                )}
              />
            </button>
          </div>

          <AnimatePresence initial={false}>
            {showEarly ? (
              <motion.div
                id={earlyListId}
                initial={reduceMotion ? false : { opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={reduceMotion ? undefined : { opacity: 0, height: 0 }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className="overflow-hidden"
              >
                <ol className="mt-7 space-y-7 border-l border-zinc-200/80 md:space-y-8 md:border-l-0 dark:border-zinc-800">
                  {earlyEntries.map((entry) => (
                    <ChangelogRow
                      key={entry._id}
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

export function CopyTextButton({
  value,
  label,
  copiedLabel,
  variant = 'primary',
}: {
  value: string
  label: string
  copiedLabel?: string
  variant?: 'primary' | 'secondary'
}) {
  const [status, setStatus] = useState<'idle' | 'copied' | 'error'>('idle')
  const timerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current)
      }
    }
  }, [])

  const handleCopy = async () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current)
      timerRef.current = null
    }
    try {
      await navigator.clipboard.writeText(value)
      setStatus('copied')
    } catch {
      setStatus('error')
    }
    timerRef.current = window.setTimeout(() => {
      setStatus('idle')
      timerRef.current = null
    }, 2400)
  }

  return (
    <div
      className={cn(
        'inline-flex flex-col gap-1',
        variant === 'secondary' ? 'items-center' : 'items-start'
      )}
    >
      <button
        type="button"
        onClick={handleCopy}
        className={cn(
          'inline-flex min-h-11 touch-manipulation items-center justify-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors sm:min-h-9',
          variant === 'primary'
            ? 'bg-emerald-700 text-white hover:bg-emerald-800 active:bg-emerald-900 dark:bg-emerald-400 dark:text-zinc-950 dark:hover:bg-emerald-300'
            : 'border border-zinc-200 bg-zinc-50 text-zinc-700 hover:border-emerald-700/45 hover:text-emerald-700 dark:border-zinc-700 dark:bg-zinc-800/80 dark:text-zinc-200 dark:hover:border-emerald-400/45 dark:hover:text-emerald-400'
        )}
      >
        {status === 'copied' ? (
          <>
            <Check aria-hidden="true" className="size-3.5 shrink-0" />
            <span>{copiedLabel ?? `已复制 ${value}`}</span>
          </>
        ) : (
          <>
            <Copy aria-hidden="true" className="size-3.5 shrink-0" />
            <span>{label}</span>
          </>
        )}
      </button>
      <span
        role="status"
        aria-live="polite"
        className={cn(
          'text-xs',
          status === 'error'
            ? 'text-rose-700 dark:text-rose-400'
            : 'sr-only'
        )}
      >
        {status === 'copied'
          ? `已复制 ${value}`
          : status === 'error'
            ? `复制失败，请手动选中 ${value}`
            : ''}
      </span>
    </div>
  )
}
