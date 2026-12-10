'use client'

import * as Tabs from '@radix-ui/react-tabs'
import { BookOpen, Box, Download, FileText, Image as ImageIcon, Play, Wrench } from 'lucide-react'
import Image from 'next/image'
import type { ReactNode } from 'react'

import { Badge } from '~/components/shadcn/badge'
import { Button } from '~/components/shadcn/button'
import { Card } from '~/components/shadcn/card'
import { resourceCategories } from '~/config/resources'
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

function ResourceRows({ resources }: { resources: Resource[] }) {
  return (
    <ul className="divide-y divide-zinc-200 border-t border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
      {resources.map((resource) => {
        const category = resource.category?.trim()
        const Icon = resourceIcons.find(({ pattern }) => pattern.test(category ?? ''))?.Icon
          ?? resourceIcons.find(({ pattern }) => pattern.test(resource.name))?.Icon
          ?? FileText
        const titleColor = resource.titleColor === 'red'
          ? 'text-red-700 dark:text-red-400'
          : 'text-black dark:text-zinc-100'
        const size = resource.size?.trim()

        return (
          <li key={resource._id} className="flex items-center gap-3 px-4 py-3 sm:gap-4 sm:px-6">
            {resource.cover ? (
              <div className="relative aspect-video w-16 shrink-0 overflow-hidden rounded-md bg-zinc-100 sm:w-24 dark:bg-zinc-800">
                <Image
                  src={resource.cover.src}
                  alt={resource.cover.alt}
                  fill
                  unoptimized
                  className="object-cover"
                />
              </div>
            ) : (
              <Icon aria-hidden="true" className="size-4 shrink-0 text-emerald-700 dark:text-emerald-400" />
            )}

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <h3 className={cn('min-w-0 wrap-anywhere text-sm font-bold leading-snug', titleColor)}>
                  {resource.name}
                </h3>
                {resource.pinned === true ? <Badge variant="secondary">置顶</Badge> : null}
              </div>
              {category || size ? (
                <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-zinc-600 dark:text-zinc-400">
                  {category ? <Badge variant="secondary">{category}</Badge> : null}
                  {size ? <span className="wrap-anywhere tabular-nums">{size}</span> : null}
                </div>
              ) : null}
            </div>

            <Button
              asChild
              className="h-11 shrink-0 rounded-md bg-neutral-900 px-2.5 font-medium text-neutral-50 hover:bg-neutral-900/80 active:bg-neutral-900 active:text-neutral-50 sm:px-3 dark:bg-neutral-200 dark:text-neutral-900 dark:hover:bg-neutral-200/80 dark:active:bg-neutral-200 dark:active:text-neutral-900"
            >
              <a href={resource.url} target="_blank" rel="noopener noreferrer" aria-label={`Download：${resource.name}（新窗口打开）`}>
                <Download aria-hidden="true" className="size-4" />
                Download
              </a>
            </Button>
          </li>
        )
      })}
    </ul>
  )
}

const categoryDescriptions = {
  software: '这里收录可下载的软件和实用工具。',
  materials: '这里收录文档、模板和可下载的素材。',
  tutorials: '这里收录学习教程和配套资料。',
} satisfies Record<(typeof resourceCategories)[number]['value'], string>

export function ResourceList({ resources, children }: { resources: Resource[]; children: ReactNode }) {
  return (
    <>
      {children}

      <Tabs.Root defaultValue={resourceCategories[0].value} className="mt-4 sm:mt-6">
        <Tabs.List
          aria-label="资源分类"
          className="flex w-full flex-wrap gap-1 rounded-xl bg-zinc-100 p-1 dark:bg-zinc-800/80"
        >
          {resourceCategories.map(({ title, value }) => (
            <Tabs.Trigger
              key={value}
              value={value}
              className="min-h-11 flex-1 rounded-lg px-2.5 text-sm font-medium whitespace-nowrap text-zinc-600 transition-colors hover:bg-zinc-200/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700/70 data-[state=active]:bg-white data-[state=active]:text-emerald-700 data-[state=active]:shadow-sm dark:text-zinc-300 dark:hover:bg-zinc-700/60 dark:focus-visible:ring-emerald-400/70 dark:data-[state=active]:bg-zinc-700 dark:data-[state=active]:text-emerald-400"
            >
              {title}
            </Tabs.Trigger>
          ))}
        </Tabs.List>

        {resourceCategories.map(({ title, value }) => {
          const visibleResources = resources.filter((resource) => resource.resourceCategory === value)

          return (
            <Tabs.Content key={value} value={value} className="mt-3 rounded-xl sm:mt-4">
              <Card>
                <div className="px-4 py-4 sm:px-6 sm:py-5">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                    <h2 className="text-lg font-semibold">{title}</h2>
                    <p className="text-sm text-zinc-600 tabular-nums dark:text-zinc-400">
                      共 {visibleResources.length} 个资源
                    </p>
                  </div>
                  <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                    {categoryDescriptions[value]}
                  </p>
                </div>

                {visibleResources.length > 0 ? (
                  <ResourceRows resources={visibleResources} />
                ) : (
                  <p className="border-t border-zinc-200 px-4 py-8 text-center text-sm text-zinc-600 dark:border-zinc-800 dark:text-zinc-400">
                    这个分类暂时没有资源。
                  </p>
                )}
              </Card>
            </Tabs.Content>
          )
        })}
      </Tabs.Root>
    </>
  )
}
