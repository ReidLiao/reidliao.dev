'use client'

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ChevronDown } from 'lucide-react'
import React, { useId, useState } from 'react'

import { cn } from '~/lib/utils'
import type { Donor } from '~/sanity/queries'

const INITIAL_VISIBLE_DONORS = 6

function DonorItem({ donor }: { donor: Donor }) {
  return (
    <li className="py-3 first:pt-0 last:pb-0">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <span className="min-w-0 break-words text-sm font-medium text-zinc-900 dark:text-zinc-100">
          {donor.name}
        </span>
        <time
          dateTime={donor.date}
          className="shrink-0 font-mono text-xs tabular-nums text-zinc-600 dark:text-zinc-400"
        >
          {donor.date}
        </time>
      </div>
      {donor.message ? (
        <p className="mt-1.5 text-sm leading-relaxed text-pretty text-zinc-600 dark:text-zinc-400">
          {donor.message}
        </p>
      ) : null}
    </li>
  )
}

export function DonorList({ donors }: { donors: readonly Donor[] }) {
  const [expanded, setExpanded] = useState(false)
  const reduceMotion = useReducedMotion()
  const extraListId = useId()

  const initialDonors = donors.slice(0, INITIAL_VISIBLE_DONORS)
  const extraDonors = donors.slice(INITIAL_VISIBLE_DONORS)

  return (
    <div className="mt-4">
      <ul className="divide-y divide-zinc-200/80 dark:divide-zinc-800">
        {initialDonors.map((donor) => (
          <DonorItem key={donor._id} donor={donor} />
        ))}
      </ul>

      {extraDonors.length > 0 ? (
        <>
          <AnimatePresence initial={false}>
            {expanded ? (
              <motion.div
                id={extraListId}
                initial={reduceMotion ? false : { opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={reduceMotion ? undefined : { opacity: 0, height: 0 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className="overflow-hidden border-t border-zinc-200/80 dark:border-zinc-800"
              >
                <ul className="divide-y divide-zinc-200/80 pt-3 dark:divide-zinc-800">
                  {extraDonors.map((donor) => (
                    <DonorItem key={donor._id} donor={donor} />
                  ))}
                </ul>
              </motion.div>
            ) : null}
          </AnimatePresence>

          <div className="mt-4 border-t border-zinc-200/80 pt-3.5 dark:border-zinc-800">
            <button
              type="button"
              aria-expanded={expanded}
              aria-controls={extraListId}
              onClick={() => setExpanded((prev) => !prev)}
              className="group inline-flex min-h-11 w-full touch-manipulation items-center justify-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50/80 px-3 py-2 text-xs font-medium text-zinc-700 transition-colors hover:border-emerald-700/45 hover:text-emerald-700 sm:min-h-9 dark:border-zinc-800 dark:bg-zinc-900/70 dark:text-zinc-300 dark:hover:border-emerald-400/45 dark:hover:text-emerald-400"
            >
              <span>
                {expanded
                  ? '收起早期记录'
                  : `展开其余 ${extraDonors.length} 位支持者`}
              </span>
              <ChevronDown
                aria-hidden="true"
                className={cn(
                  'size-3.5 shrink-0 text-zinc-500 transition-transform duration-200 group-hover:text-emerald-700 motion-reduce:transition-none dark:text-zinc-400 dark:group-hover:text-emerald-400',
                  expanded && 'rotate-180'
                )}
              />
            </button>
          </div>
        </>
      ) : null}
    </div>
  )
}
