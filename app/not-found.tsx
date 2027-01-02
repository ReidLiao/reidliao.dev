import type { Metadata } from 'next'
import Link from 'next/link'

import { SkipLink } from '~/app/(main)/SkipLink'
import { ThemeSwitcher } from '~/app/(main)/ThemeSwitcher'
import { AvatarPicture } from '~/components/AvatarPicture'
import { MotionProvider } from '~/components/MotionProvider'
import { notFoundMetadata, NotFoundView } from '~/components/NotFoundView'
import { Container } from '~/components/ui/Container'

export const metadata: Metadata = notFoundMetadata

export default function NotFoundPage() {
  return (
    <>
      <SkipLink />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 select-none bg-[url('/grid-black.svg')] bg-top bg-repeat dark:bg-[url('/grid.svg')]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none fixed top-0 block h-[800px] w-full select-none bg-[radial-gradient(103.72%_46.58%_at_50%_0%,rgba(5,5,5,0.045)_0%,rgba(0,0,0,0)_100%)] dark:bg-[radial-gradient(103.72%_46.58%_at_50%_0%,rgba(255,255,255,0.09)_0%,rgba(255,255,255,0)_100%)]"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 flex justify-center sm:px-8"
      >
        <div className="flex w-full max-w-7xl lg:px-8">
          <div className="w-full bg-zinc-50/90 ring-1 ring-zinc-100 transition-colors duration-300 dark:bg-zinc-900/80 dark:ring-zinc-400/20" />
        </div>
      </div>

      <MotionProvider>
        <div className="relative flex min-h-dvh flex-col text-zinc-800 transition-colors duration-300 dark:text-zinc-200">
          <header className="pt-6">
            <Container>
              <div className="flex items-center justify-between gap-4">
                <Link
                  href="/"
                  className="group inline-flex min-h-11 touch-manipulation items-center gap-3 rounded-full pr-2 transition-colors duration-150"
                >
                  <AvatarPicture
                    alt=""
                    outlined
                    size={40}
                    className="size-10"
                    priority
                  />
                  <span className="flex flex-col text-left leading-tight">
                    <span className="text-sm font-semibold text-zinc-900 transition-colors duration-150 group-hover:text-emerald-700 dark:text-zinc-100 dark:group-hover:text-emerald-400">
                      青柠夜栈
                    </span>
                    <span
                      translate="no"
                      className="font-mono text-xs text-zinc-500 dark:text-zinc-400"
                    >
                      reidliao.dev
                    </span>
                  </span>
                </Link>
                <ThemeSwitcher className="inline-flex min-h-11 min-w-11 touch-manipulation items-center justify-center" />
              </div>
            </Container>
          </header>

          <main
            id="main-content"
            tabIndex={-1}
            className="flex flex-1 items-center py-10 sm:py-16"
          >
            <Container className="w-full">
              <NotFoundView />
            </Container>
          </main>

          <footer className="pb-[max(2rem,env(safe-area-inset-bottom))] pt-2">
            <Container>
              <p className="text-center text-xs text-zinc-500 dark:text-zinc-400">
                &copy; {new Date().getFullYear()} 青柠夜栈 ·{' '}
                <Link
                  href="/about"
                  className="inline-flex min-h-11 touch-manipulation items-center px-1 underline decoration-zinc-300 underline-offset-4 transition-colors duration-150 hover:text-emerald-700 hover:decoration-emerald-700/50 dark:decoration-zinc-700 dark:hover:text-emerald-400 dark:hover:decoration-emerald-400/50"
                >
                  关于本站
                </Link>
              </p>
            </Container>
          </footer>
        </div>
      </MotionProvider>
    </>
  )
}
