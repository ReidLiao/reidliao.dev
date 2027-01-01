'use client'

import 'dayjs/locale/zh-cn'

import { useMutation, useQuery } from '@tanstack/react-query'
import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'
import React from 'react'
import { useSnapshot } from 'valtio'

import { useSiteAuth } from '~/app/(main)/SiteAuth'
import { TiltedSendIcon, XIcon } from '~/assets'
import { AvatarPicture } from '~/components/AvatarPicture'
import { CommentMarkdown } from '~/components/CommentMarkdown'
import { Alert } from '~/components/shadcn/alert'
import { AlertDialog } from '~/components/shadcn/alert-dialog'
import { Badge } from '~/components/shadcn/badge'
import { Button } from '~/components/shadcn/button'
import { Skeleton } from '~/components/shadcn/skeleton'
import { Textarea } from '~/components/shadcn/textarea'
import { type GuestbookDto } from '~/db/dto/guestbook.dto'
import { parseDisplayName } from '~/lib/string'

import {
  appendMessages,
  guestbookState,
  removeMessage,
  setMessages,
  updateMessageReply,
} from './guestbook.state'

dayjs.extend(relativeTime)

function getStableAvatarIndex(id: string) {
  let hash = 0
  for (let i = 0; i < id.length; i += 1) {
    hash = (hash * 31 + id.charCodeAt(i)) >>> 0
  }
  return (hash % 8) + 1
}

function Message({
  message,
  canDelete,
}: {
  message: GuestbookDto
  canDelete: boolean
}) {
  const [isReplying, setIsReplying] = React.useState(false)
  const [reply, setReply] = React.useState(message.reply ?? '')
  const [replyError, setReplyError] = React.useState<string | null>(null)
  const [deleteError, setDeleteError] = React.useState<string | null>(null)

  React.useEffect(() => {
    setReply(message.reply ?? '')
  }, [message.reply])

  const { mutate: onDelete, isPending: isLoading } = useMutation({
    mutationKey: ['guestbook-delete', message.id],
    mutationFn: async () => {
      setDeleteError(null)
      const res = await fetch(`/api/guestbook/${message.id}`, {
        method: 'DELETE',
      })
      if (!res.ok) {
        throw new Error('删除失败，请稍后重试')
      }
      return message.id
    },
    onSuccess: (id) => {
      removeMessage(id)
    },
    onError: (err: Error) => {
      setDeleteError(err.message)
    },
  })

  const { mutate: saveReply, isPending: isSavingReply } = useMutation({
    mutationKey: ['guestbook-reply', message.id],
    mutationFn: async () => {
      const res = await fetch(`/api/guestbook/${message.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reply }),
      })
      const data = (await res.json().catch(() => ({}))) as {
        reply?: string | null
        repliedAt?: Date | string | null
        error?: string
      }
      if (!res.ok || !data.reply || !data.repliedAt) {
        throw new Error(data.error ?? '回复失败，请稍后再试')
      }
      return data
    },
    onSuccess: (data) => {
      updateMessageReply(message.id, data.reply ?? null, data.repliedAt ?? null)
      setIsReplying(false)
      setReplyError(null)
    },
    onError: (error: Error) => setReplyError(error.message),
  })

  const { mutate: removeReply, isPending: isRemovingReply } = useMutation({
    mutationKey: ['guestbook-reply-delete', message.id],
    mutationFn: async () => {
      const res = await fetch(`/api/guestbook/${message.id}?reply=true`, {
        method: 'DELETE',
      })
      if (!res.ok) {
        throw new Error('删除回复失败，请稍后再试')
      }
    },
    onSuccess: () => {
      updateMessageReply(message.id, null, null)
      setReply('')
      setIsReplying(false)
      setReplyError(null)
    },
    onError: (error: Error) => setReplyError(error.message),
  })

  const isReplyLoading = isSavingReply || isRemovingReply

  const handleReplySubmit = () => {
    if (isReplyLoading || reply.trim().length === 0) return
    setReplyError(null)
    saveReply()
  }

  return (
    <li className="py-5 first:pt-4 last:pb-2">
      <div className="flex items-start gap-3">
        <AvatarPicture
          src={
            message.userInfo.imageUrl ??
            `/avatars/avatar_${getStableAvatarIndex(message.id)}.png`
          }
          size={40}
          className="size-9 ring-1 ring-zinc-200/80 sm:size-10 dark:ring-zinc-700/80"
          unoptimized
        />

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              {parseDisplayName(message.userInfo)}
            </span>
            <time
              dateTime={message.createdAt.toString()}
              suppressHydrationWarning
              className="text-xs text-zinc-500 dark:text-zinc-400"
            >
              {dayjs(message.createdAt).locale('zh-cn').fromNow()}
            </time>

            {canDelete ? (
              <div className="ml-auto flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setReplyError(null)
                    setIsReplying((value) => !value)
                  }}
                  className="inline-flex min-h-11 touch-manipulation items-center rounded-lg px-2.5 text-xs font-medium text-zinc-600 transition-colors hover:bg-emerald-700/10 hover:text-emerald-700 sm:min-h-8 dark:text-zinc-400 dark:hover:bg-emerald-400/10 dark:hover:text-emerald-400"
                >
                  {message.reply ? '修改回复' : '回复'}
                </button>
                <AlertDialog
                  title="确定删除这条留言？"
                  onConfirm={() => onDelete()}
                  disabled={isLoading}
                >
                  <button
                    type="button"
                    disabled={isLoading}
                    className="inline-flex min-h-11 touch-manipulation items-center gap-1 rounded-lg px-2.5 text-xs font-medium text-zinc-600 transition-colors hover:bg-red-50 hover:text-red-600 disabled:opacity-50 sm:min-h-8 dark:text-zinc-400 dark:hover:bg-red-950/40 dark:hover:text-red-400"
                    aria-label="删除留言"
                  >
                    <XIcon aria-hidden="true" className="size-3.5" />
                    删除
                  </button>
                </AlertDialog>
              </div>
            ) : null}
          </div>

          <div className="comment__message mt-2 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
            <CommentMarkdown>{message.message}</CommentMarkdown>
          </div>

          {deleteError ? (
            <Alert variant="error" role="alert" className="mt-2.5 px-3 py-2 text-xs">
              {deleteError}
            </Alert>
          ) : null}
        </div>
      </div>

      {canDelete && isReplying ? (
        <div className="mt-3 ml-4 rounded-xl border border-zinc-200 bg-zinc-50/85 p-3 sm:ml-[3.25rem] dark:border-zinc-800 dark:bg-zinc-900/70">
          <Textarea
            aria-label="站长回复内容"
            name="reply"
            autoComplete="off"
            value={reply}
            onChange={(event) => {
              setReply(event.target.value)
              if (replyError) setReplyError(null)
            }}
            onKeyDown={(event) => {
              if (
                event.key === 'Enter' &&
                (event.metaKey || event.ctrlKey) &&
                !event.nativeEvent.isComposing
              ) {
                event.preventDefault()
                handleReplySubmit()
              }
            }}
            maxLength={600}
            rows={3}
            placeholder="写一条站长回复…"
            className="resize-y rounded-lg text-sm"
          />
          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
              {reply.length}/600
            </span>
            <div className="flex flex-wrap items-center gap-2">
              {message.reply ? (
                <AlertDialog
                  title="确定删除这条回复？"
                  onConfirm={() => removeReply()}
                  disabled={isReplyLoading}
                >
                  <Button
                    variant="ghost"
                    type="button"
                    disabled={isReplyLoading}
                    className="min-h-11 touch-manipulation px-3 text-xs text-red-600 hover:bg-red-50 sm:h-9 sm:min-h-9 dark:text-red-400 dark:hover:bg-red-950/30"
                  >
                    删除回复
                  </Button>
                </AlertDialog>
              ) : null}
              <Button
                variant="outline"
                type="button"
                disabled={isReplyLoading}
                onClick={() => {
                  setReplyError(null)
                  setIsReplying(false)
                }}
                className="min-h-11 touch-manipulation px-3 text-xs sm:h-9 sm:min-h-9"
              >
                取消
              </Button>
              <Button
                variant="download"
                type="button"
                aria-busy={isSavingReply}
                disabled={isReplyLoading || reply.trim().length === 0}
                onClick={handleReplySubmit}
                className="min-h-11 touch-manipulation gap-1.5 px-3.5 text-xs sm:h-9 sm:min-h-9"
              >
                {isSavingReply ? (
                  <span
                    aria-hidden="true"
                    className="size-3.5 rounded-full border-2 border-current border-r-transparent motion-safe:animate-spin"
                  />
                ) : (
                  <TiltedSendIcon aria-hidden="true" className="size-3.5" />
                )}
                {isSavingReply ? '保存中…' : '保存回复'}
              </Button>
            </div>
          </div>
          {replyError ? (
            <Alert variant="error" role="alert" className="mt-2.5 px-3 py-2 text-xs">
              {replyError}
            </Alert>
          ) : null}
        </div>
      ) : null}

      {message.reply && message.repliedAt ? (
        <div className="mt-3 ml-4 rounded-xl border border-emerald-700/20 bg-emerald-50/45 px-3.5 py-3 sm:ml-[3.25rem] dark:border-emerald-400/20 dark:bg-emerald-400/[0.06]">
          <div className="flex flex-wrap items-center gap-2">
            <AvatarPicture
              size={24}
              className="size-6 ring-1 ring-emerald-700/20 dark:ring-emerald-400/25"
            />
            <Badge variant="default">站长</Badge>
            <time
              dateTime={message.repliedAt.toString()}
              suppressHydrationWarning
              className="text-xs text-zinc-600 dark:text-zinc-400"
            >
              {dayjs(message.repliedAt).locale('zh-cn').fromNow()}
            </time>
          </div>
          <div className="comment__message mt-2 text-sm leading-relaxed text-zinc-800 dark:text-zinc-200">
            <CommentMarkdown>{message.reply}</CommentMarkdown>
          </div>
        </div>
      ) : null}
    </li>
  )
}
const MessageBlock = React.memo(Message)

type GuestbookPage = {
  messages: GuestbookDto[]
  hasMore: boolean
  nextOffset: number
}

export function GuestbookFeeds(props: {
  messages?: GuestbookDto[]
  hasMore?: boolean
  nextOffset?: number
}) {
  const { user } = useSiteAuth()
  const [hasMore, setHasMore] = React.useState(props.hasMore ?? false)
  const [nextOffset, setNextOffset] = React.useState(
    props.nextOffset ?? props.messages?.length ?? 0
  )
  const [isLoadingMore, setIsLoadingMore] = React.useState(false)
  const [loadMoreError, setLoadMoreError] = React.useState<string | null>(null)
  const [isFeedSynced, setIsFeedSynced] = React.useState(false)
  const hasPaginatedRef = React.useRef(false)
  const isSiteOwner = Boolean(
    (user?.publicMetadata as { siteOwner?: boolean } | undefined)?.siteOwner
  )

  const {
    data: feed,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['guestbook'],
    queryFn: async () => {
      const res = await fetch('/api/guestbook')
      const data = (await res.json()) as GuestbookPage & { error?: string }
      if (!res.ok || !Array.isArray(data.messages)) {
        throw new Error(data.error ?? '留言暂时无法加载，请稍后再试')
      }
      return data
    },
    refetchInterval: () =>
      typeof document !== 'undefined' &&
      document.visibilityState === 'visible'
        ? 60000
        : false,
    refetchIntervalInBackground: false,
    staleTime: 15_000,
    refetchOnWindowFocus: 'always',
    initialData: props.messages
      ? {
          messages: props.messages,
          hasMore: props.hasMore ?? false,
          nextOffset: props.nextOffset ?? props.messages.length,
        }
      : undefined,
  })
  const snapshot = useSnapshot(guestbookState)
  const messages = isFeedSynced ? snapshot.messages : (feed?.messages ?? [])

  React.useEffect(() => {
    if (!feed) return
    setMessages(feed.messages)
    setIsFeedSynced(true)
    if (!hasPaginatedRef.current) {
      setHasMore(feed.hasMore)
      setNextOffset(feed.nextOffset)
    }
  }, [feed])

  const loadMore = async () => {
    if (isLoadingMore) return
    setIsLoadingMore(true)
    setLoadMoreError(null)
    try {
      const res = await fetch(`/api/guestbook?offset=${nextOffset}`)
      const data = (await res.json()) as GuestbookPage & { error?: string }
      if (!res.ok || !Array.isArray(data.messages)) {
        throw new Error(data.error ?? '留言加载失败，请稍后重试')
      }
      hasPaginatedRef.current = true
      appendMessages(data.messages)
      setHasMore(data.hasMore)
      setNextOffset(data.nextOffset)
    } catch (err) {
      setLoadMoreError(
        err instanceof Error ? err.message : '留言加载失败，请稍后重试'
      )
    } finally {
      setIsLoadingMore(false)
    }
  }

  if (isLoading && !props.messages) {
    return (
      <div
        className="relative"
        role="status"
        aria-label="正在加载留言"
        aria-busy="true"
      >
        <div className="flex items-center justify-between border-b border-zinc-200/80 pb-3 dark:border-zinc-800">
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-4 w-16" />
        </div>
        <ul role="list" className="divide-y divide-zinc-200/80 dark:divide-zinc-800">
          {Array.from({ length: 4 }, (_, index) => (
            <li key={index} className="py-5">
              <div className="flex items-start gap-3">
                <Skeleton className="size-9 shrink-0 rounded-full sm:size-10" />
                <div className="flex-1 space-y-2.5 pt-1">
                  <Skeleton className="h-3.5 w-32" />
                  <Skeleton className="h-3.5 w-5/6" />
                  {index % 2 === 0 ? (
                    <Skeleton className="h-14 w-full rounded-xl" />
                  ) : null}
                </div>
              </div>
            </li>
          ))}
        </ul>
        <span className="sr-only">留言加载中…</span>
      </div>
    )
  }

  return (
    <div className="relative pb-14 sm:pb-0">
      <div className="flex items-baseline justify-between border-b border-zinc-200/80 pb-3 dark:border-zinc-800">
        <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
          访客留言
        </h2>
        <span className="font-mono text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
          {messages.length > 0 ? `已展示 ${messages.length} 条` : '暂无留言'}
        </span>
      </div>

      {isError && messages.length === 0 ? (
        <div className="mt-4 rounded-2xl border border-zinc-200 bg-white/80 p-6 text-center dark:border-zinc-800 dark:bg-zinc-900/60">
          <p role="alert" className="text-sm text-red-600 dark:text-red-400">
            {error instanceof Error ? error.message : '留言暂时无法加载，请稍后再试'}
          </p>
          <Button
            type="button"
            variant="outline"
            onClick={() => void refetch()}
            className="mt-4 min-h-11 touch-manipulation sm:h-9 sm:min-h-9"
          >
            重新加载
          </Button>
        </div>
      ) : messages.length === 0 ? (
        <div className="mt-4 rounded-2xl border border-dashed border-zinc-300 px-6 py-12 text-center dark:border-zinc-700">
          <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
            还没有留言，来做第一位留下足迹的访客吧。
          </p>
          <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400">
            支持匿名快速留言（最多 120 字）或登录后发布最长 600 字的 Markdown 内容。
          </p>
        </div>
      ) : (
        <ul
          role="list"
          className="divide-y divide-zinc-200/80 dark:divide-zinc-800"
        >
          {messages.map((message) => (
            <MessageBlock
              key={message.id}
              message={message}
              canDelete={isSiteOwner}
            />
          ))}
        </ul>
      )}

      {hasMore ? (
        <div className="relative z-10 mt-6 flex flex-col items-center gap-2">
          <Button
            type="button"
            variant="secondary"
            disabled={isLoadingMore}
            aria-busy={isLoadingMore}
            onClick={loadMore}
            className="min-h-11 w-full touch-manipulation rounded-full px-6 text-xs font-medium disabled:opacity-100 sm:w-auto"
          >
            {isLoadingMore && (
              <span
                aria-hidden="true"
                className="size-3.5 rounded-full border-2 border-current border-r-transparent motion-safe:animate-spin"
              />
            )}
            {isLoadingMore ? '加载中…' : '加载更多留言'}
          </Button>
          {loadMoreError ? (
            <p role="alert" className="text-xs text-red-600 dark:text-red-400">
              {loadMoreError}
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}
