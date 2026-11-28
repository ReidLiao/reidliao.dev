import { count, isNotNull } from 'drizzle-orm'
import { unstable_cache } from 'next/cache'

import { db } from '~/db'
import { subscribers } from '~/db/schema'

const getCachedSubscriberCount = unstable_cache(
  async () => {
    const [result] = await db
      .select({ count: count() })
      .from(subscribers)
      .where(isNotNull(subscribers.subscribedAt))

    return result?.count ?? 0
  },
  ['subscriber-count'],
  { revalidate: 3600, tags: ['subscriber-count'] }
)

export function getSubscriberCount() {
  return getCachedSubscriberCount()
}
