'use client'

import { ClerkProvider, useClerk, UserButton, useUser } from '@clerk/nextjs'
import { motion } from 'framer-motion'
import { usePathname } from 'next/navigation'
import React from 'react'
import { createPortal } from 'react-dom'

import { GitHubBrandIcon, GoogleBrandIcon, MailIcon } from '~/assets'
import { avatarRingClassName } from '~/components/AvatarPicture'
import { url } from '~/lib'
import { zhCN } from '~/lib/clerkLocalizations'

import type { SiteUser } from './SiteAuth'

type SessionProps = {
  slot: HTMLDivElement | null
  onUserChange: (user: SiteUser | null) => void
  loginRequested: boolean
  onLoginRequestedChange: (requested: boolean) => void
}

export default function ClerkSession({
  children,
  ...props
}: React.PropsWithChildren<SessionProps>) {
  return (
    <ClerkProvider localization={zhCN} afterSignOutUrl={url('/').href}>
      <SessionAccount {...props} />
      {children}
    </ClerkProvider>
  )
}

function SessionAccount({
  slot,
  onUserChange,
  loginRequested,
  onLoginRequestedChange,
}: SessionProps) {
  const pathname = usePathname()
  const clerk = useClerk()
  const { user, isLoaded } = useUser()
  const loginHandled = React.useRef(false)
  const authPage = /^\/sign-(in|up)(?:\/|$)/.test(pathname)

  React.useEffect(() => {
    if (authPage) return

    // Clerk 7 的 Next 适配器会在会话激活前等待清理 Router Cache 的 Server Action。
    // 公开页的登录状态来自客户端会话，写入接口和后台各自校验身份。
    const clerkWindow = window as Window & {
      __internal_onBeforeSetActive?: (intent: string) => Promise<void>
    }
    const previous = clerkWindow.__internal_onBeforeSetActive
    const skipCacheInvalidation = () => Promise.resolve()
    clerkWindow.__internal_onBeforeSetActive = skipCacheInvalidation

    return () => {
      if (clerkWindow.__internal_onBeforeSetActive === skipCacheInvalidation) {
        clerkWindow.__internal_onBeforeSetActive = previous
      }
    }
  }, [authPage])

  const StrategyIcon = React.useMemo(() => {
    const strategy = user?.primaryEmailAddress?.verification.strategy
    if (!strategy) return null

    switch (strategy) {
      case 'from_oauth_github':
        return GitHubBrandIcon
      case 'from_oauth_google':
        return GoogleBrandIcon
      default:
        return MailIcon
    }
  }, [user?.primaryEmailAddress?.verification.strategy])

  React.useEffect(() => {
    if (!isLoaded) return
    onUserChange(user ?? null)
    if (user && !authPage) clerk.closeSignIn()
  }, [authPage, clerk, isLoaded, user, onUserChange])

  React.useEffect(() => {
    if (!loginRequested) {
      loginHandled.current = false
      return
    }
    if (!isLoaded || loginHandled.current) return
    loginHandled.current = true
    onLoginRequestedChange(false)
    if (!user) clerk.openSignIn({ forceRedirectUrl: url(pathname).href })
  }, [clerk, isLoaded, loginRequested, onLoginRequestedChange, pathname, user])

  if (!user || !slot) return null
  return createPortal(
    <motion.div
      className="pointer-events-auto relative flex h-10 items-center"
      initial={{ opacity: 0, x: 25 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 25 }}
    >
      <UserButton
        appearance={{
          elements: {
            avatarBox: `size-9 overflow-hidden rounded-full ${avatarRingClassName}`,
            avatarImage: 'block size-full object-cover',
          },
        }}
      />
      {StrategyIcon ? (
        <span className="pointer-events-none absolute -bottom-1 -right-1 flex h-4 w-4 select-none items-center justify-center rounded-full bg-white dark:bg-zinc-900">
          <StrategyIcon className="h-3 w-3" />
        </span>
      ) : null}
    </motion.div>,
    slot
  )
}
