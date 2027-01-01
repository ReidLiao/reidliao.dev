'use client'

import { type GuestbookDto } from '~/db/dto/guestbook.dto'

import { GuestbookFeeds } from './GuestbookFeeds'
import { GuestbookInput } from './GuestbookInput'

export function Guestbook(props: {
  messages?: GuestbookDto[]
  hasMore?: boolean
  nextOffset?: number
}) {
  return (
    <section
      aria-label="留言与交流"
      className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)] lg:items-start lg:gap-10"
    >
      <div className="min-w-0 lg:sticky lg:top-24">
        <GuestbookInput />
      </div>

      <div className="min-w-0">
        <GuestbookFeeds {...props} />
      </div>
    </section>
  )
}
