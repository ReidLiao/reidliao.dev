'use client'

import { AnimatePresence, motion } from 'framer-motion'
import React from 'react'

import { UserArrowLeftIcon } from '~/assets'
import { Tooltip } from '~/components/ui/Tooltip'

import { useSiteAuth } from './SiteAuth'

export default function HeaderUserInfo() {
  const [tooltipOpen, setTooltipOpen] = React.useState(false)
  const { user, signIn, restoringSession, setAccountSlot } = useSiteAuth()

  return (
    <div ref={setAccountSlot}>
      {restoringSession && !user && <div className="size-10" aria-hidden />}
      {!user && !restoringSession && (
        <motion.div
          className="pointer-events-auto"
          initial={{ opacity: 0, x: 25 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 25 }}
        >
          <Tooltip.Provider disableHoverableContent>
            <Tooltip.Root open={tooltipOpen} onOpenChange={setTooltipOpen}>
              <Tooltip.Trigger asChild>
                <button
                  type="button"
                  aria-label="登录"
                  onClick={signIn}
                  className="group h-10 rounded-full bg-gradient-to-b from-zinc-50/50 to-white/90 px-3 text-sm shadow-lg shadow-zinc-800/5 ring-1 ring-zinc-900/5 backdrop-blur transition dark:from-zinc-900/50 dark:to-zinc-800/90 dark:ring-white/10 dark:hover:ring-white/20"
                >
                  <UserArrowLeftIcon className="h-5 w-5" />
                </button>
              </Tooltip.Trigger>
              <AnimatePresence>
                {tooltipOpen ? (
                  <Tooltip.Portal forceMount>
                    <Tooltip.Content asChild>
                      <motion.div
                        initial={{ opacity: 0, scale: 0.96 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                      >
                        登录
                      </motion.div>
                    </Tooltip.Content>
                  </Tooltip.Portal>
                ) : null}
              </AnimatePresence>
            </Tooltip.Root>
          </Tooltip.Provider>
        </motion.div>
      )}
    </div>
  )
}
