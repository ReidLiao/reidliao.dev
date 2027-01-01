'use client'

import { useMutation } from '@tanstack/react-query'
import { clsxm } from '@zolplay/utils'
import { useReducedMotion } from 'framer-motion'
import { UserRound } from 'lucide-react'
import React from 'react'
import { emoji, useReward } from 'react-rewards'
import TextareaAutosize from 'react-textarea-autosize'

import { signBook } from '~/app/(main)/guestbook/guestbook.state'
import { useSiteAuth } from '~/app/(main)/SiteAuth'
import {
  EyeCloseIcon,
  EyeOpenIcon,
  TiltedSendIcon,
  UserArrowLeftIcon,
} from '~/assets'
import { AvatarPicture } from '~/components/AvatarPicture'
import { CommentMarkdown } from '~/components/CommentMarkdown'
import { RichLink } from '~/components/links/RichLink'
import { Badge } from '~/components/shadcn/badge'
import { Button } from '~/components/shadcn/button'
import { type GuestbookDto } from '~/db/dto/guestbook.dto'

const MAX_MESSAGE_LENGTH = 600
const MAX_ANONYMOUS_MESSAGE_LENGTH = 120
const DRAFT_STORAGE_KEY = 'guestbook:draft'

type GuestbookErrorResponse = {
  error?: unknown
}

function NeutralVisitorAvatar() {
  return (
    <span
      aria-hidden="true"
      className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-zinc-100 text-zinc-600 ring-1 ring-zinc-200/80 dark:bg-zinc-800 dark:text-zinc-300 dark:ring-zinc-700/80"
    >
      <UserRound className="size-4" />
    </span>
  )
}

export function GuestbookInput() {
  const { user, restoringSession, signIn } = useSiteAuth()
  const shouldReduceMotion = useReducedMotion()
  const textareaRef = React.useRef<HTMLTextAreaElement>(null)
  const rewardsRef = React.useRef<HTMLDivElement>(null)
  const hasHydratedDraftRef = React.useRef(false)
  const [message, setMessage] = React.useState('')
  const [isPreviewing, setIsPreviewing] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [statusMessage, setStatusMessage] = React.useState<string | null>(null)

  const maxLength = user ? MAX_MESSAGE_LENGTH : MAX_ANONYMOUS_MESSAGE_LENGTH
  const trimmedLength = message.trim().length
  const isOverLimit = message.length > maxLength
  const overLimitCount = message.length - maxLength

  React.useEffect(() => {
    try {
      const savedDraft = window.sessionStorage.getItem(DRAFT_STORAGE_KEY)
      if (savedDraft) {
        setMessage(savedDraft)
      }
    } catch {
      // Ignore storage access failures in restricted environments.
    } finally {
      hasHydratedDraftRef.current = true
    }
  }, [])

  React.useEffect(() => {
    if (!hasHydratedDraftRef.current) return
    try {
      if (message) {
        window.sessionStorage.setItem(DRAFT_STORAGE_KEY, message)
      } else {
        window.sessionStorage.removeItem(DRAFT_STORAGE_KEY)
      }
    } catch {
      // Ignore storage quota or access errors.
    }
  }, [message])

  React.useEffect(() => {
    if (!statusMessage) return
    const timer = window.setTimeout(() => setStatusMessage(null), 3500)
    return () => window.clearTimeout(timer)
  }, [statusMessage])

  React.useEffect(() => {
    if (!isPreviewing) return
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsPreviewing(false)
        window.requestAnimationFrame(() => textareaRef.current?.focus())
      }
    }
    window.addEventListener('keydown', handleEscape)
    return () => window.removeEventListener('keydown', handleEscape)
  }, [isPreviewing])

  const { reward } = useReward(rewardsRef, emoji, {
    emojis: [
      '🤓',
      '😊',
      '🥳',
      '🤩',
      '🤪',
      '🤯',
      '🥰',
      '😎',
      '🤗',
      '😇',
      '🥸',
      '🤠',
      '💯',
      '🤔',
      '🤫',
      '🤭',
      '🙏',
      '👀',
      '👨🏻‍💻',
    ],
    count: 62,
  })

  const { mutate: signGuestbook, isPending: isLoading } = useMutation({
    mutationKey: ['guestbook'],
    mutationFn: async () => {
      setError(null)
      setStatusMessage(null)
      const res = await fetch('/api/guestbook', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: message.trim(),
          anonymous: !user,
        }),
      })
      if (!res.ok) {
        const payload = (await res
          .json()
          .catch(() => ({}))) as GuestbookErrorResponse
        throw new Error(
          typeof payload.error === 'string'
            ? payload.error
            : res.status === 429
              ? '发送太频繁，请稍后再试'
              : '发送失败，请稍后重试'
        )
      }
      const data: GuestbookDto = await res.json()
      return data
    },
    onSuccess: (data) => {
      setMessage('')
      setIsPreviewing(false)
      setStatusMessage('留言已发布')
      try {
        window.sessionStorage.removeItem(DRAFT_STORAGE_KEY)
      } catch {
        // Ignore storage errors.
      }
      if (!shouldReduceMotion) {
        reward()
      }
      signBook(data)
    },
    onError: (err: Error) => {
      setError(err.message)
    },
  })

  const onClickSend = () => {
    if (isLoading || trimmedLength === 0 || isOverLimit) {
      return
    }
    signGuestbook()
  }

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (
      event.key === 'Enter' &&
      (event.metaKey || event.ctrlKey) &&
      !event.nativeEvent.isComposing
    ) {
      event.preventDefault()
      onClickSend()
    }
  }

  const togglePreview = () => {
    if (isPreviewing) {
      setIsPreviewing(false)
      window.requestAnimationFrame(() => textareaRef.current?.focus())
      return
    }
    if (trimmedLength === 0) return
    setIsPreviewing(true)
  }

  return (
    <div
      className={clsxm(
        'relative overflow-hidden rounded-2xl border border-zinc-200 bg-white transition-colors focus-within:border-emerald-700 focus-within:ring-2 focus-within:ring-emerald-700/20 dark:border-zinc-800 dark:bg-zinc-900/75 dark:focus-within:border-emerald-400 dark:focus-within:ring-emerald-400/20',
        isLoading && 'opacity-80'
      )}
    >
      {/* 顶部身份状态栏：整合匿名说明与登录入口 */}
      <div className="flex items-center justify-between gap-3 border-b border-zinc-200/80 px-4 py-3 dark:border-zinc-800">
        {restoringSession ? (
          <div className="flex min-w-0 items-center gap-2.5">
            <span
              aria-hidden="true"
              className="size-8 shrink-0 rounded-full bg-zinc-200/80 dark:bg-zinc-800"
            />
            <div className="min-w-0">
              <p className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
                正在确认登录状态…
              </p>
            </div>
          </div>
        ) : user ? (
          <div className="flex min-w-0 items-center gap-2.5">
            {user.imageUrl ? (
              <AvatarPicture
                src={user.imageUrl}
                size={32}
                className="size-8 ring-1 ring-zinc-200/80 dark:ring-zinc-700/80"
                unoptimized
              />
            ) : (
              <NeutralVisitorAvatar />
            )}
            <div className="min-w-0">
              <p className="text-sm font-semibold leading-5 text-zinc-900 dark:text-zinc-100">
                已登录
              </p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                可发布最长 600 字的 Markdown 留言
              </p>
            </div>
          </div>
        ) : (
          <>
            <div className="flex min-w-0 items-center gap-2.5">
              <NeutralVisitorAvatar />
              <div className="min-w-0">
                <p className="text-sm font-semibold leading-5 text-zinc-900 dark:text-zinc-100">
                  匿名访客
                </p>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  最多 120 字 · 登录可写 600 字
                </p>
              </div>
            </div>
            <Button
              type="button"
              variant="outline"
              onClick={signIn}
              className="min-h-11 shrink-0 touch-manipulation gap-1.5 rounded-full px-3.5 text-xs font-medium sm:h-9 sm:min-h-9"
            >
              <UserArrowLeftIcon aria-hidden="true" className="size-3.5" />
              登录
            </Button>
          </>
        )}
      </div>

      {/* 主编辑 / 预览区域 */}
      <div className="px-4 pt-3.5 pb-3">
        {isPreviewing ? (
          <div>
            <div className="mb-2 flex items-center justify-between gap-2">
              <Badge variant="secondary">预览模式</Badge>
              <span className="hidden text-xs text-zinc-500 sm:inline dark:text-zinc-400">
                按 Esc 返回编辑
              </span>
            </div>
            <div className="comment__message min-h-[78px] text-sm leading-6 text-zinc-800 dark:text-zinc-200">
              <CommentMarkdown>{message}</CommentMarkdown>
            </div>
          </div>
        ) : (
          <div>
            <label htmlFor="guestbook-message" className="sr-only">
              留言内容
            </label>
            <TextareaAutosize
              id="guestbook-message"
              name="message"
              autoComplete="off"
              ref={textareaRef}
              minRows={3}
              maxRows={10}
              disabled={isLoading}
              className="block min-h-[78px] w-full resize-none border-0 bg-transparent p-0 text-sm leading-6 text-zinc-900 placeholder:text-zinc-500 focus:outline-none focus-visible:![box-shadow:none] dark:text-zinc-100 dark:placeholder:text-zinc-400"
              value={message}
              onChange={(event) => {
                setMessage(event.target.value)
                if (error) setError(null)
                if (statusMessage) setStatusMessage(null)
              }}
              placeholder={
                user
                  ? '写下你的想法、技术勘误或折腾心得…'
                  : '欢迎匿名留个言，聊聊文章、自建或软件折腾…'
              }
              onKeyDown={handleKeyDown}
            />
          </div>
        )}

        {isOverLimit ? (
          <p
            role="alert"
            className="mt-2.5 text-xs leading-relaxed text-red-600 dark:text-red-400"
          >
            {user
              ? `已超出 ${overLimitCount} 字（上限 ${MAX_MESSAGE_LENGTH} 字），请适当精简后再发布。`
              : `已超出 ${overLimitCount} 字（匿名上限 ${MAX_ANONYMOUS_MESSAGE_LENGTH} 字），可精简内容或登录解锁 ${MAX_MESSAGE_LENGTH} 字额度。`}
          </p>
        ) : error ? (
          <p
            role="alert"
            className="mt-2.5 text-xs leading-relaxed text-red-600 dark:text-red-400"
          >
            {error}
          </p>
        ) : null}

        <p
          role="status"
          aria-live="polite"
          className="mt-2 text-xs font-medium text-emerald-700 empty:hidden dark:text-emerald-400"
        >
          {statusMessage ?? ''}
        </p>
      </div>

      {/* 底部元信息与操作栏：Markdown/GFM 与字数默认常显 */}
      <footer className="border-t border-zinc-200/80 bg-zinc-50/75 px-4 py-3 dark:border-zinc-800 dark:bg-zinc-900/50">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs text-zinc-500 dark:text-zinc-400">
          <span className="inline-flex flex-wrap items-center gap-x-1">
            <span>支持 Markdown 与</span>
            <RichLink
              favicon={false}
              href="https://docs.github.com/zh/get-started/writing-on-github/getting-started-with-writing-and-formatting-on-github/basic-writing-and-formatting-syntax"
              className="-my-2 inline-flex min-h-11 touch-manipulation items-center py-2 font-medium text-emerald-700 underline decoration-emerald-700/40 underline-offset-4 transition-colors hover:text-emerald-800 sm:my-0 sm:min-h-0 sm:py-0 dark:text-emerald-400 dark:decoration-emerald-400/40 dark:hover:text-emerald-300"
            >
              GFM 语法
            </RichLink>
          </span>

          <span
            aria-label={`已输入 ${message.length} 字，上限 ${maxLength} 字`}
            className={clsxm(
              'font-mono text-xs tabular-nums',
              isOverLimit
                ? 'font-semibold text-red-600 dark:text-red-400'
                : 'text-zinc-600 dark:text-zinc-400'
            )}
          >
            {message.length}/{maxLength}
          </span>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <span className="hidden text-xs text-zinc-500 sm:inline dark:text-zinc-400">
            <kbd className="font-mono">Ctrl</kbd>/<kbd className="font-mono">⌘</kbd>+
            <kbd className="font-mono">Enter</kbd>
          </span>

          <div className="flex w-full items-center justify-end gap-2 sm:w-auto">
            <Button
              type="button"
              variant="outline"
              aria-pressed={isPreviewing}
              disabled={isLoading || (!isPreviewing && trimmedLength === 0)}
              onClick={togglePreview}
              className="min-h-11 flex-1 touch-manipulation gap-1.5 text-xs sm:h-9 sm:min-h-9 sm:flex-none sm:px-3"
            >
              {isPreviewing ? (
                <EyeCloseIcon aria-hidden="true" className="size-4" />
              ) : (
                <EyeOpenIcon aria-hidden="true" className="size-4" />
              )}
              {isPreviewing ? '继续编辑' : '预览'}
            </Button>

            <Button
              type="button"
              variant="download"
              aria-busy={isLoading}
              disabled={isLoading || trimmedLength === 0 || isOverLimit}
              onClick={onClickSend}
              className="min-h-11 flex-1 touch-manipulation gap-1.5 text-xs sm:h-9 sm:min-h-9 sm:flex-none sm:px-4"
            >
              {isLoading ? (
                <span
                  aria-hidden="true"
                  className="size-3.5 rounded-full border-2 border-current border-r-transparent motion-safe:animate-spin"
                />
              ) : (
                <TiltedSendIcon aria-hidden="true" className="size-4" />
              )}
              {isLoading ? '发送中…' : '发布留言'}
            </Button>
          </div>
        </div>

        <div
          className="pointer-events-none absolute right-6 bottom-4 w-1/2 select-none"
          ref={rewardsRef}
        />
      </footer>
    </div>
  )
}
