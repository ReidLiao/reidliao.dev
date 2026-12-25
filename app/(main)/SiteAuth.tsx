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
  restoringSession: boolean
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
  const [restoringSession, setRestoringSession] = React.useState(false)
  const [slot, setAccountSlot] = React.useState<HTMLDivElement | null>(null)

  const restoreSession = React.useCallback(() => {
    // Cookie 仅提示需要恢复会话，身份始终由 Clerk 确认。
    const hasSession = document.cookie.split(';').some((cookie) =>
      /^__(?:session|client_uat)(?:_[^=]+)?=(?!0$).+/.test(cookie.trim())
    )
    if (hasSession && !active) {
      setRestoringSession(true)
      setActive(true)
    }
  }, [active])

  React.useEffect(() => {
    if (authPage) {
      setActive(true)
    } else {
      restoreSession()
    }
  }, [authPage, restoreSession])

  const onUserChange = React.useCallback((nextUser: SiteUser | null) => {
    setUser(nextUser)
    setRestoringSession(false)
  }, [])

  const auth = React.useMemo(
    () => ({
      user,
      restoringSession,
      setAccountSlot,
      restoreSession,
      signIn() {
        setActive(true)
        setLoginRequested(true)
      },
    }),
    [user, restoringSession, restoreSession]
  )

  return (
    <AuthContext.Provider value={auth}>
      {!authPage && children}
      {(active || authPage) && (
        <React.Suspense fallback={null}>
          <ClerkSession
            slot={slot}
            onUserChange={onUserChange}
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
