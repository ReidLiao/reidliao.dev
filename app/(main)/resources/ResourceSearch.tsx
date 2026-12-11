import Image from 'next/image'
import Link from 'next/link'

import { Badge } from '~/components/shadcn/badge'
import { Button } from '~/components/shadcn/button'
import { Card, CardDescription } from '~/components/shadcn/card'
import { Separator } from '~/components/shadcn/separator'
import { cn } from '~/lib/utils'
import type { Resource } from '~/sanity/queries/resources'

import { ResourceDownloadButton, ResourceDownloadToaster } from './ResourceDownloadButton'

function ResourceCard({ resource }: { resource: Resource }) {
  const summary = resource.summary?.trim()
  const publishedAt = resource.publishedAt?.trim()
  const details = [resource.format, resource.size, resource.storage]
    .map((value) => value?.trim())
    .filter(Boolean)

  return (
    <Card as="li" className="flex min-w-0 flex-col p-4 sm:p-5">
      <h2 className={cn(
        'wrap-anywhere text-base font-bold',
        resource.titleColor === 'red' ? 'text-red-700 dark:text-red-400' : 'text-zinc-900 dark:text-zinc-100'
      )}>
        {resource.name}
      </h2>
      {summary ? <CardDescription className="mt-1 wrap-anywhere leading-relaxed">{summary}</CardDescription> : null}
      {details.length ? (
        <div className="mt-3 flex flex-wrap gap-2">
          {details.map((value, index) => (
            <Badge key={index} variant="secondary" className="max-w-full wrap-anywhere">{value}</Badge>
          ))}
        </div>
      ) : null}

      <div className="mt-auto">
        <Separator className="my-4" />
        <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
          <div className="flex min-w-0 items-center gap-2 text-xs text-zinc-600 dark:text-zinc-400">
            <Image
              src={resource.avatarSrc || '/avatar-64.webp'}
              alt=""
              width={24}
              height={24}
              unoptimized
              className="size-6 shrink-0 rounded-full object-cover"
            />
            {publishedAt ? (
              <span>上传于 <time dateTime={publishedAt} className="whitespace-nowrap tabular-nums">{publishedAt}</time></span>
            ) : null}
          </div>
          <div className="ml-auto flex max-w-full flex-wrap justify-end gap-2">
            <Button
              asChild
              variant="outline"
              className="h-9 min-w-[93px] shrink-0 rounded-lg bg-white px-3.5 text-sm dark:bg-zinc-900 dark:hover:bg-zinc-800"
            >
              <Link href="/guestbook" aria-label={`反馈：${resource.name}`}>
                反馈
              </Link>
            </Button>
            <ResourceDownloadButton name={resource.name} url={resource.url} />
          </div>
        </div>
      </div>
    </Card>
  )
}

export function ResourceList({ resources }: { resources: Resource[] }) {
  if (!resources.length) {
    return <p className="mt-5 text-sm text-zinc-600 dark:text-zinc-400">暂无收录资源。</p>
  }

  return (
    <>
      <ul role="list" className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
        {resources.map((resource) => <ResourceCard key={resource._id} resource={resource} />)}
      </ul>
      <ResourceDownloadToaster />
    </>
  )
}
