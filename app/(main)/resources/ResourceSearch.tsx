'use client'

import { BookOpen, Box, Download, FileText, Image as ImageIcon, Play, Wrench } from 'lucide-react'
import { useId, useState } from 'react'

import { Badge } from '~/components/shadcn/badge'
import { Button } from '~/components/shadcn/button'
import { Card } from '~/components/shadcn/card'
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

function ResourceRows({ id, resources }: { id: string; resources: Resource[] }) {
  return (
    <ul id={id} className="grid gap-4 lg:gap-0 lg:rounded-xl lg:border lg:border-zinc-200 lg:bg-white dark:lg:border-zinc-800 dark:lg:bg-zinc-900">
      {resources.map((resource) => {
        const category = resource.category?.trim()
        const Icon = resourceIcons.find(({ pattern }) => pattern.test(category ?? ''))?.Icon
          ?? resourceIcons.find(({ pattern }) => pattern.test(resource.name))?.Icon
          ?? FileText
        const titleColor = resource.titleColor === 'red'
          ? 'text-red-700 dark:text-red-400'
          : 'text-zinc-900 dark:text-zinc-100'
        const titleBadge = resource.titleBadge?.trim()
        const publishedAt = resource.publishedAt?.trim()
        const size = resource.size?.trim()

        return (
          <Card
            as="li"
            key={resource._id}
            className="flex min-w-0 flex-col gap-2 p-4 lg:flex-row lg:items-center lg:gap-4 lg:rounded-none lg:border-x-0 lg:border-t-0 lg:last:border-b-0 lg:border-b-zinc-200 lg:bg-transparent lg:py-2.5 dark:lg:border-b-zinc-800 dark:lg:bg-transparent"
          >
            <div className="contents lg:flex lg:min-w-0 lg:flex-1 lg:items-center lg:gap-2">
              <div className="flex min-w-0 items-start gap-2">
                <Icon aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-lime-700 dark:text-lime-400" />
                <h2 className={cn('min-w-0 wrap-anywhere text-sm font-bold leading-snug', titleColor)}>{resource.name}</h2>
              </div>
              {category || publishedAt || titleBadge ? (
                <div className="flex flex-wrap items-center gap-2 lg:max-w-1/2 lg:shrink-0">
                  {category ? <Badge className="min-w-0 wrap-anywhere">{category}</Badge> : null}
                  {publishedAt ? (
                    <Badge className="bg-lime-50 text-lime-800 ring-lime-700/20 dark:bg-lime-400/10 dark:text-lime-300 dark:ring-lime-400/20">
                      <time dateTime={publishedAt} className="whitespace-nowrap tabular-nums">{publishedAt}</time>
                    </Badge>
                  ) : null}
                  {titleBadge ? <Badge>{titleBadge}</Badge> : null}
                </div>
              ) : null}
            </div>
            {size ? <p className="wrap-anywhere text-xs text-zinc-500 tabular-nums lg:max-w-28 dark:text-zinc-400">{size}</p> : null}
            <a
              href={resource.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`下载${resource.name}（新窗口打开）`}
              className={cn(
                buttonBaseStyles,
                'mt-auto min-h-11 w-full gap-1.5 whitespace-nowrap rounded-md bg-[#047857] text-xs font-semibold text-white hover:bg-lime-400 hover:text-zinc-950 active:bg-lime-500 lg:mt-0 lg:min-h-0 lg:w-auto lg:shrink-0 lg:py-1'
              )}
            >
              <Download aria-hidden="true" className="size-4" />
              下载
            </a>
          </Card>
        )
      })}
    </ul>
  )
}

export function ResourceList({ resources }: { resources: Resource[] }) {
  const listId = useId()
  const [expanded, setExpanded] = useState(false)
  const visibleResources = expanded ? resources : resources.slice(0, 5)
  const remainingCount = Math.max(0, resources.length - 5)

  return (
    <div className="mt-5">
      {visibleResources.length > 0 ? (
        <ResourceRows id={listId} resources={visibleResources} />
      ) : (
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          暂无收录资源。
        </p>
      )}
      {remainingCount > 0 ? (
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
