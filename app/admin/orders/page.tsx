import { currentUser } from '@clerk/nextjs/server'
import {
  and,
  desc,
  eq,
  exists,
  ilike,
  inArray,
  isNotNull,
  isNull,
  not,
  or,
} from 'drizzle-orm'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'

import { Button } from '~/components/shadcn/button'
import { db } from '~/db'
import { orderEvents, orders, payments } from '~/db/schema'
import {
  manualUnlock,
  PurchaseError,
  refundPartial,
} from '~/lib/purchases/orders'
import { chinaTime, yuan } from '~/lib/purchases/price'
import { sendReceipt } from '~/lib/purchases/receipt'

export const dynamic = 'force-dynamic'
export const metadata = {
  title: '订单管理',
  robots: { index: false, follow: false },
}

async function owner() {
  const user = await currentUser()
  if (user?.publicMetadata.siteOwner !== true) notFound()
  return user.id
}

async function handle(form: FormData) {
  'use server'
  const actor = await owner()
  const id = form.get('id')
  const action = form.get('action')
  if (
    typeof id !== 'string' ||
    !/^[a-f0-9]{32}$/.test(id) ||
    form.get('confirmed') !== 'yes'
  )
    notFound()
  let message = '已完成'
  try {
    if (action === 'unlock') await manualUnlock(id, actor)
    else if (action === 'refund') await refundPartial(id, actor)
    else if (action === 'mail' || action === 'link') {
      const [order] = await db.select().from(orders).where(eq(orders.id, id))
      if (!order) throw new PurchaseError('订单不存在。')
      await sendReceipt(order, actor, action === 'link')
    } else throw new PurchaseError('无效操作。')
  } catch (error) {
    message =
      error instanceof PurchaseError
        ? error.message
        : '操作尚未确认，请核对订单状态后重试。'
  }
  redirect(
    '/admin/orders?' + new URLSearchParams({ q: id, message }).toString()
  )
}

const statuses = [
  '未付',
  '已付第一笔',
  '已付完',
  '已解锁',
  '退款确认中',
  '已退款',
]

export default async function OrdersPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string
    status?: string
    page?: string
    message?: string
  }>
}) {
  await owner()
  const params = await searchParams
  const q = typeof params.q === 'string' ? params.q.trim().slice(0, 160) : ''
  const status = params.status ?? ''
  const page = Math.max(
    1,
    Math.min(100000, parseInt(params.page ?? '1', 10) || 1)
  )
  const first = exists(
    db
      .select({ id: payments.id })
      .from(payments)
      .where(and(eq(payments.orderId, orders.id), isNotNull(payments.paidAt)))
  )
  const filter = [
    and(isNull(orders.paidAt), not(first)),
    and(first, isNull(orders.paidAt), isNull(orders.refundRequestedAt)),
    isNotNull(orders.paidAt),
    isNotNull(orders.unlockedAt),
    and(isNotNull(orders.refundRequestedAt), isNull(orders.refundedAt)),
    isNotNull(orders.refundedAt),
  ][statuses.indexOf(status)]
  const pattern = '%' + q + '%'
  const rows = await db
    .select()
    .from(orders)
    .where(
      and(
        filter,
        q
          ? or(
              ilike(orders.id, pattern),
              ilike(orders.email, pattern),
              ilike(orders.name, pattern),
              ilike(orders.productId, pattern)
            )
          : undefined
      )
    )
    .orderBy(desc(orders.createdAt))
    .limit(21)
    .offset((page - 1) * 20)
  const list = rows.slice(0, 20)
  const ids = list.map((row) => row.id)
  const [parts, events] = await Promise.all([
    db
      .select()
      .from(payments)
      .where(inArray(payments.orderId, ids))
      .orderBy(payments.createdAt),
    db
      .select()
      .from(orderEvents)
      .where(inArray(orderEvents.orderId, ids))
      .orderBy(orderEvents.id),
  ])
  const href = (n: number) =>
    '/admin/orders?' +
    new URLSearchParams({ q, status, page: String(n) }).toString()
  return (
    <div className="space-y-5 text-sm text-zinc-800 dark:text-zinc-100">
      <h1 className="text-2xl font-bold">订单管理</h1>
      <form className="flex flex-wrap gap-3">
        <input
          name="q"
          aria-label="订单号、邮箱、产品"
          defaultValue={q}
          placeholder="订单号、邮箱、产品"
          className="min-h-11 rounded-lg border bg-transparent px-3"
        />
        <select
          name="status"
          aria-label="订单状态"
          defaultValue={status}
          className="min-h-11 rounded-lg border bg-transparent px-3"
        >
          <option value="">全部状态</option>
          {statuses.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <Button type="submit">查询</Button>
      </form>
      {params.message && <p role="status">{params.message}</p>}
      {!list.length && <p>暂无匹配订单</p>}
      {list.map((row) => {
        const attempts = parts.filter((p) => p.orderId === row.id)
        const paid = attempts
          .filter((p) => p.paidAt)
          .reduce((n, p) => n + p.amount, 0)
        return (
          <article
            key={row.id}
            className="space-y-2 rounded-xl border border-zinc-200 p-4 wrap-anywhere dark:border-zinc-700"
          >
            <h2 className="font-semibold">
              {row.name} · ¥{yuan(row.amount)} ·{' '}
              {row.paidAt ? '已付完' : paid ? '已付第一笔' : '未付'} ·{' '}
              {row.unlockedAt ? '已解锁' : '未解锁'}
            </h2>
            <p>
              {row.id} · {chinaTime(row.createdAt)}（北京时间）
            </p>
            <p>
              {row.email} · {row.userId}
            </p>
            {row.refundRequestedAt && (
              <p>{row.refundedAt ? '已退款' : '退款确认中，请核实后重试'}</p>
            )}
            <details>
              <summary className="cursor-pointer py-2">
                分笔记录与订单操作
              </summary>
              {attempts.map((p) => (
                <p key={p.id}>
                  第 {p.part} 笔 · ¥{yuan(p.amount)} ·{' '}
                  {p.paidAt
                    ? '已付 ' + chinaTime(p.paidAt)
                    : p.closedAt
                      ? '已关闭'
                      : p.expiresAt.getTime() <= Date.now()
                        ? '已到期，待核对'
                        : '待支付'}{' '}
                  · 商户单号 {p.id} {p.tradeNo && ' · 支付宝 ' + p.tradeNo}
                </p>
              ))}
              {events
                .filter((e) => e.orderId === row.id)
                .map((e) => (
                  <p key={e.id}>
                    {chinaTime(e.createdAt)} · {e.action} · {e.actor}
                  </p>
                ))}
              {!row.refundedAt && (
                <form
                  action={handle}
                  className="mt-4 flex flex-wrap items-center gap-3"
                >
                  <input type="hidden" name="id" value={row.id} />
                  <label>
                    <input
                      type="checkbox"
                      name="confirmed"
                      value="yes"
                      required
                    />{' '}
                    已核对订单和收件人，确认操作
                  </label>
                  {row.unlockedAt ? (
                    <>
                      <Button type="submit" name="action" value="mail">
                        补发订单邮件
                      </Button>
                      {row.kind === 'download' && (
                        <Button type="submit" name="action" value="link">
                          发送夸克链接到买家邮箱
                        </Button>
                      )}
                    </>
                  ) : (
                    <>
                      {!row.refundRequestedAt && (
                        <Button type="submit" name="action" value="unlock">
                          手动解锁
                        </Button>
                      )}
                      {paid > 0 && !row.paidAt && (
                        <Button
                          type="submit"
                          variant="outline"
                          name="action"
                          value="refund"
                        >
                          {row.refundRequestedAt ? '重试退款' : '退回首笔'} ¥
                          {yuan(paid)}
                        </Button>
                      )}
                    </>
                  )}
                </form>
              )}
            </details>
          </article>
        )
      })}
      <div className="flex gap-4">
        {page > 1 && <Link href={href(page - 1)}>上一页</Link>}
        {rows.length > 20 && <Link href={href(page + 1)}>下一页</Link>}
      </div>
    </div>
  )
}
