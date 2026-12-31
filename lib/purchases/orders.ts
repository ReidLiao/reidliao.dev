import { randomUUID } from 'node:crypto'

import { and, desc, eq, gte, isNull, lte, or, sql, sum } from 'drizzle-orm'

import { db } from '~/db'
import { orderEvents, orders, payments } from '~/db/schema'

import { checkoutUrl, refundFirst, unpaidAndClosed } from './alipay'
import type { Offer } from './catalog'
import { chinaTime, dailyLimit, installments, singleLimit } from './price'

export type Order = typeof orders.$inferSelect
export type Payment = typeof payments.$inferSelect
type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0]
export class PurchaseError extends Error {}

function newId() {
  return randomUUID().replaceAll('-', '')
}

export async function buyerOrder(
  userId: string,
  offer: Offer,
  conn: Transaction | typeof db = db
) {
  const [order] = await conn
    .select()
    .from(orders)
    .where(
      and(
        eq(orders.userId, userId),
        eq(orders.productId, offer.productId),
        eq(orders.kind, offer.kind),
        isNull(orders.refundedAt)
      )
    )
    .orderBy(desc(orders.createdAt))
    .limit(1)
  if (!order) return null
  const parts = await conn
    .select()
    .from(payments)
    .where(eq(payments.orderId, order.id))
  return { order, parts }
}

function ensurePayable(order: Order) {
  if (order.unlockedAt || order.paidAt || order.refundRequestedAt)
    throw new PurchaseError('订单状态已更新，请刷新查看。')
}

async function expire(tx: Transaction, part: Payment) {
  if (
    part.expiresAt.getTime() + 60000 > Date.now() ||
    !(await unpaidAndClosed(part.id))
  ) {
    throw new PurchaseError('上一笔交易仍在确认，请稍后刷新或联系站长。')
  }
  await tx
    .update(payments)
    .set({ closedAt: new Date() })
    .where(eq(payments.id, part.id))
}

export async function checkout(
  userId: string,
  email: string,
  offer: Offer,
  expected: number,
  expectedPaid: number
) {
  const url = await db.transaction(async (tx) => {
    // 串行预留日额度，防止不同账号同时下单越过限额。
    await tx.execute(sql`select pg_advisory_xact_lock(7263551)`)
    const existing = await buyerOrder(userId, offer, tx)
    let order = existing?.order
    if (order) {
      const [locked] = await tx
        .select()
        .from(orders)
        .where(eq(orders.id, order.id))
        .for('update')
      if (!locked) throw new PurchaseError('订单状态已更新，请刷新。')
      ensurePayable(locked)
      order = locked
    }
    const parts = order
      ? await tx.select().from(payments).where(eq(payments.orderId, order.id))
      : []
    const paid = parts.reduce(
      (sum, part) => sum + (part.paidAt ? part.amount : 0),
      0
    )
    if (paid !== expectedPaid)
      throw new PurchaseError('付款进度已更新，请刷新订单状态。')
    const number = paid > 0 ? 2 : 1
    const amount = order?.amount ?? offer.amount
    if (amount !== expected) throw new PurchaseError('价格有更新，请刷新确认。')
    const next = installments(amount)[number - 1]
    if (!next || next > singleLimit)
      throw new PurchaseError('暂不支持，单笔限 50 元')
    const open = parts.find((p) => !p.paidAt && !p.closedAt)
    if (open && order) {
      if (open.expiresAt.getTime() > Date.now() + 5000) {
        return checkoutUrl(
          open.id,
          order.name,
          open.amount,
          open.expiresAt,
          offer.path
        )
      }
      await expire(tx, open)
    }
    const now = new Date()
    const start = new Date(chinaTime(now).slice(0, 10) + 'T00:00:00+08:00')
    const midnight = start.getTime() + 86400000
    const expiresAt = new Date(
      Math.min(midnight - 1000, now.getTime() + 15 * 60000)
    )
    if (expiresAt.getTime() - now.getTime() < 60000)
      throw new PurchaseError('即将跨日，请零点后再试。')
    // 通知可能晚于付款链接到期。未确认关闭的交易仍占用当日额度。
    const pendingToday = and(
      isNull(payments.paidAt),
      isNull(payments.closedAt),
      gte(payments.expiresAt, start)
    )
    const [reserved] = await tx
      .select({ total: sum(payments.amount) })
      .from(payments)
      .where(or(gte(payments.paidAt, start), pendingToday))
    let required = Number(reserved?.total ?? 0) + next - dailyLimit
    if (required > 0) {
      const expired = await tx
        .select()
        .from(payments)
        .where(
          and(
            pendingToday,
            lte(payments.expiresAt, new Date(now.getTime() - 60000))
          )
        )
        .orderBy(desc(payments.amount))
        .limit(3)
      const checked = await Promise.allSettled(
        expired.map((p) => unpaidAndClosed(p.id))
      )
      for (const [i, result] of checked.entries()) {
        const part = expired[i]
        if (!part || result.status !== 'fulfilled' || !result.value) continue
        const closed = await tx
          .update(payments)
          .set({ closedAt: new Date() })
          .where(and(eq(payments.id, part.id), pendingToday))
          .returning()
        if (closed.length) required -= part.amount
      }
      if (required > 0) return null
    }
    if (!order) {
      const [created] = await tx
        .insert(orders)
        .values({ ...offer, id: newId(), userId, email })
        .returning()
      if (!created) throw new Error('Order creation failed')
      order = created
    }
    const id = newId()
    await tx
      .insert(payments)
      .values({ id, orderId: order.id, part: number, amount: next, expiresAt })
    return checkoutUrl(id, order.name, next, expiresAt, offer.path)
  })
  if (!url) throw new PurchaseError('今日可用额度不足，请稍后再试。')
  return url
}

export async function settle(receipt: {
  id: string
  tradeNo: string
  amount: number
  paidAt: Date
}) {
  return db.transaction(async (tx) => {
    const [candidate] = await tx
      .select({ orderId: payments.orderId })
      .from(payments)
      .where(eq(payments.id, receipt.id))
    if (!candidate) throw new Error('Unknown payment')
    const [order] = await tx
      .select()
      .from(orders)
      .where(eq(orders.id, candidate.orderId))
      .for('update')
    const parts = await tx
      .select()
      .from(payments)
      .where(eq(payments.orderId, candidate.orderId))
    const part = parts.find((p) => p.id === receipt.id)
    if (!order || !part || part.closedAt || receipt.amount !== part.amount)
      throw new Error('Payment mismatch')
    if (part.paidAt) {
      if (part.tradeNo !== receipt.tradeNo) throw new Error('Trade mismatch')
      return order
    }
    if (
      order.refundRequestedAt ||
      parts.some((p) => p.part === part.part && p.paidAt)
    )
      throw new Error('Payment conflict')
    const total = parts.reduce(
      (s, p) => s + (p.paidAt ? p.amount : 0),
      receipt.amount
    )
    if (total > order.amount) throw new Error('Amount mismatch')
    const { paidAt, tradeNo } = receipt
    await tx
      .update(payments)
      .set({ paidAt, tradeNo })
      .where(eq(payments.id, receipt.id))
    await tx.insert(orderEvents).values({
      orderId: order.id,
      actor: 'alipay',
      action: total === order.amount ? '已付完' : '已付第一笔',
    })
    if (total !== order.amount) return order
    const [updated] = await tx
      .update(orders)
      .set({ paidAt, unlockedAt: order.unlockedAt ?? new Date() })
      .where(eq(orders.id, order.id))
      .returning()
    if (!order.unlockedAt)
      await tx
        .insert(orderEvents)
        .values({ orderId: order.id, actor: 'system', action: '已解锁' })
    return updated
  })
}

export async function manualUnlock(orderId: string, actor: string) {
  return db.transaction(async (tx) => {
    const [order] = await tx
      .select()
      .from(orders)
      .where(eq(orders.id, orderId))
      .for('update')
    if (!order || order.refundRequestedAt || order.unlockedAt)
      throw new PurchaseError('当前状态无法解锁。')
    await tx
      .update(orders)
      .set({ unlockedAt: new Date() })
      .where(eq(orders.id, orderId))
    await tx.insert(orderEvents).values({ orderId, actor, action: '人工解锁' })
  })
}

export async function refundPartial(orderId: string, actor: string) {
  // 先冻结续付和人工解锁。网络中断后按同一个退款请求号重试。
  const first = await db.transaction(async (tx) => {
    const [order] = await tx
      .select()
      .from(orders)
      .where(eq(orders.id, orderId))
      .for('update')
    if (!order || order.unlockedAt || order.paidAt || order.refundedAt)
      throw new PurchaseError('当前状态无法退首笔。')
    const parts = await tx
      .select()
      .from(payments)
      .where(eq(payments.orderId, orderId))
    const paid = parts.find((p) => p.part === 1 && p.paidAt)
    if (!paid?.tradeNo || paid.amount >= order.amount)
      throw new PurchaseError('没有可退的首笔。')
    for (const part of parts)
      if (!part.paidAt && !part.closedAt) await expire(tx, part)
    await tx
      .update(orders)
      .set({ refundRequestedAt: new Date() })
      .where(eq(orders.id, orderId))
    await tx
      .insert(orderEvents)
      .values({ orderId, actor, action: '申请退首笔' })
    return { ...paid, tradeNo: paid.tradeNo }
  })
  await refundFirst(first.id, first.tradeNo, first.amount)
  await db.transaction(async (tx) => {
    const updated = await tx
      .update(orders)
      .set({ refundedAt: new Date() })
      .where(and(eq(orders.id, orderId), isNull(orders.refundedAt)))
      .returning()
    if (updated.length)
      await tx
        .insert(orderEvents)
        .values({ orderId, actor, action: '首笔已退' })
  })
}
