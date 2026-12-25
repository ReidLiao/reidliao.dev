'use client'

import { usePathname } from 'next/navigation'
import React from 'react'

const ClerkSession = React.lazy(() => import('./ClerkSession'))

export type SiteUser = {
  id: string
  imageUrl: string
  publicMetadata: Record<string, unknown>
}

const AuthContext = React.createContext<{
  user: SiteUser | null
  signIn: () => void
  restoreSession: () => void
  setAccountSlot: (element: HTMLDivElement | null) => void
} | null>(null)

export function useSiteAuth() {
  const auth = React.useContext(AuthContext)
  if (!auth) throw new Error('Missing SiteAuth')
  return auth
}

export function SiteAuth({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const authPage = /^\/sign-(in|up)(?:\/|$)/.test(pathname)
  const [active, setActive] = React.useState(false)
  const [loginRequested, setLoginRequested] = React.useState(false)
  const [user, setUser] = React.useState<SiteUser | null>(null)
  const [slot, setAccountSlot] = React.useState<HTMLDivElement | null>(null)

  const restoreSession = React.useCallback(() => {
    // Cookie 仅提示需要恢复会话，身份始终由 Clerk 确认。
    const hasSession = document.cookie.split(';').some((cookie) =>
      /^__(?:session|client_uat)(?:_[^=]+)?=(?!0$).+/.test(cookie.trim())
    )
    if (hasSession) setActive(true)
  }, [])

  React.useEffect(() => {
    if (authPage) {
      setActive(true)
    }
    // 留言墙的常驻输入框和站长管理操作需要现有会话。
    if (pathname === '/guestbook') restoreSession()
  }, [authPage, pathname, restoreSession])

  const auth = React.useMemo(
    () => ({
      user,
      setAccountSlot,
      restoreSession,
      signIn() {
        setActive(true)
        setLoginRequested(true)
      },
    }),
    [user, restoreSession]
  )

  return (
    <AuthContext.Provider value={auth}>
      {!authPage && children}
      {(active || authPage) && (
        <React.Suspense fallback={null}>
          <ClerkSession
            slot={slot}
            onUserChange={setUser}
            loginRequested={loginRequested}
            onLoginRequestedChange={setLoginRequested}
          >
            {authPage && children}
          </ClerkSession>
        </React.Suspense>
      )}
    </AuthContext.Provider>
  )
}
