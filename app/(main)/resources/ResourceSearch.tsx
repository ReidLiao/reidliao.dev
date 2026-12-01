'use client'

import { BookOpen, Box, Download, FileText, Image as ImageIcon, Play, Search, Wrench, X } from 'lucide-react'
import { useId, useRef, useState } from 'react'

import { Badge } from '~/components/shadcn/badge'
import { Button } from '~/components/shadcn/button'
import { Card } from '~/components/shadcn/card'
import { Input } from '~/components/shadcn/input'
import { buttonBaseStyles } from '~/components/ui/buttonStyles'
import { cn } from '~/lib/utils'
import type { Resource } from '~/sanity/queries/resources'

const resourceIcons = [
  { pattern: /图片|写真|图集|壁纸|图库|\.(?:png|jpe?g|gif|webp|svg)\b/i, Icon: ImageIcon },
  { pattern: /视频|录像|录播|影片|\.(?:mp4|mkv|mov|webm)\b/i, Icon: Play },
  { pattern: /教程|课程|教学|指南|入门|零基础|进阶/, Icon: BookOpen },
  { pattern: /文档|资料|手册|模板|配方|\.(?:pdf|docx?|xlsx?|pptx?|txt|md)\b/i, Icon: FileText },
  { pattern: /工具|脚本|\.(?:sh|ps1|bat)\b/i, Icon: Wrench },
  { pattern: /软件|安装包|客户端|会员|\.(?:dmg|pkg|msi|exe|apk)\b/i, Icon: Box },
]

function ResourceList({ id, resources }: { id: string; resources: Resource[] }) {
  return (
    <ul id={id} className="divide-y divide-zinc-200 dark:divide-zinc-800">
      {resources.map((resource) => {
        const Icon = resourceIcons.find(({ pattern }) => pattern.test(resource.name))?.Icon ?? FileText
        const titleColor = resource.titleColor === 'red'
          ? 'text-red-700 dark:text-red-400'
          : 'text-zinc-900 dark:text-zinc-100'
        const titleBadge = resource.titleBadge?.trim()
        const publishedAt = resource.publishedAt?.trim()
        const size = resource.size?.trim()

        return (
          <li key={resource._id} className="flex items-center gap-3 px-4 py-4 sm:gap-4 sm:px-5">
            <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-lg bg-emerald-50 text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-400">
              <Icon className="size-5" />
            </span>
            <div className="min-w-0 flex-1 break-words">
              <div className="text-sm font-bold leading-snug">
                <span className={titleColor}>{resource.name}</span>
                {titleBadge ? <Badge className="ml-2 align-middle">{titleBadge}</Badge> : null}
              </div>
              {publishedAt || size ? (
                <div className="mt-1 flex flex-wrap items-baseline gap-x-1.5 text-xs leading-normal text-zinc-500 dark:text-zinc-400">
                  {publishedAt ? <time dateTime={publishedAt} className="whitespace-nowrap tabular-nums">{publishedAt}</time> : null}
                  {size ? (
                    <span className="inline-flex max-w-full items-baseline gap-1.5 tabular-nums">
                      {publishedAt ? <span aria-hidden="true">·</span> : null}
                      <span className="wrap-anywhere">{size}</span>
                    </span>
                  ) : null}
                </div>
              ) : null}
            </div>
            <a
              href={resource.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`下载${resource.name}（新窗口打开）`}
              className={cn(
                buttonBaseStyles,
                'min-h-11 flex-none gap-1.5 whitespace-nowrap rounded-md bg-[#047857] text-xs font-semibold text-white hover:bg-emerald-800 active:bg-emerald-900'
              )}
            >
              <Download aria-hidden="true" className="size-4" />
              下载
            </a>
          </li>
        )
      })}
    </ul>
  )
}

export function ResourceSearch({ resources }: { resources: Resource[] }) {
  const listId = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const [query, setQuery] = useState('')
  const [expanded, setExpanded] = useState(false)
  const searchTerm = query.trim().toLowerCase()
  const matchingResources = searchTerm
    ? resources.filter(({ name }) => name.toLowerCase().includes(searchTerm))
    : []
  const visibleResources = searchTerm ? matchingResources : expanded ? resources : resources.slice(0, 5)
  const remainingCount = Math.max(0, resources.length - 5)
  const resultText = searchTerm
    ? matchingResources.length > 0
      ? `找到 ${matchingResources.length} 个`
      : '找到 0 个，试试其他关键词'
    : `共 ${resources.length} 个资源`

  return (
    <div className="mt-5">
      <div
        role="search"
        className="flex h-12 items-center gap-2 rounded-[12px] border border-zinc-300 bg-white pl-3 pr-1 focus-within:border-[#047857] dark:border-zinc-700 dark:bg-zinc-900 dark:focus-within:border-[#34D399]"
      >
        <Search aria-hidden="true" className="size-4 shrink-0 text-zinc-500 dark:text-zinc-400" />
        <label htmlFor="resource-search" className="sr-only">搜索资源</label>
        <Input
          ref={inputRef}
          id="resource-search"
          type="search"
          placeholder="搜 WPS、健身、日语…"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value)
            setExpanded(false)
          }}
          className="h-full min-w-0 flex-1 border-0 bg-transparent px-0 text-base placeholder:text-zinc-500 focus:ring-0 focus-visible:shadow-none! dark:bg-transparent dark:placeholder:text-zinc-400 dark:focus:ring-0 [&::-webkit-search-cancel-button]:appearance-none"
        />
        {query ? (
          <Button
            variant="ghost"
            size="icon"
            aria-label="清除搜索"
            className="shrink-0"
            onClick={() => {
              setQuery('')
              inputRef.current?.focus()
            }}
          >
            <X aria-hidden="true" className="size-4" />
          </Button>
        ) : null}
      </div>
      <p role="status" className="mt-3 text-xs text-zinc-500 dark:text-zinc-400">
        {resultText}
      </p>
      {visibleResources.length > 0 ? (
        <Card className="mt-3 overflow-hidden">
          <ResourceList id={listId} resources={visibleResources} />
        </Card>
      ) : !searchTerm ? (
        <p className="mt-5 text-sm text-zinc-600 dark:text-zinc-400">
          暂无收录资源。
        </p>
      ) : null}
      {!searchTerm && remainingCount > 0 ? (
        <Button
          variant="outline"
          className="mx-auto mt-4 flex min-h-11"
          aria-controls={listId}
          aria-expanded={expanded}
          onClick={() => setExpanded((previous) => !previous)}
        >
          {expanded ? '收起' : `展开更多（${remainingCount} 项）`}
        </Button>
      ) : null}
    </div>
  )
}
