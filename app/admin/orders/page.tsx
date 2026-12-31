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
import { ChevronDown, Search } from 'lucide-react'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'

import { Alert } from '~/components/shadcn/alert'
import { Badge } from '~/components/shadcn/badge'
import { Button } from '~/components/shadcn/button'
import { Card } from '~/components/shadcn/card'
import { Input } from '~/components/shadcn/input'
import { Separator } from '~/components/shadcn/separator'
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
    <div className="min-w-0 space-y-5 text-sm text-zinc-800 dark:text-zinc-100">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">订单管理</h1>
        <p className="mt-1 text-zinc-600 dark:text-zinc-400">
          查询订单、查看分笔付款记录并处理交付。
        </p>
      </header>
      <Card className="p-4">
        <form
          method="get"
          className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:items-end"
        >
          <label className="grid min-w-0 gap-1.5 font-medium">
            搜索订单
            <Input name="q" defaultValue={q} placeholder="订单号、邮箱、产品" />
          </label>
          <label className="grid min-w-0 gap-1.5 font-medium">
            订单状态
            <select
              name="status"
              defaultValue={status}
              className="h-11 w-full rounded-xl border border-zinc-300 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-900"
            >
              <option value="">全部状态</option>
              {statuses.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          <Button type="submit" className="h-11">
            <Search className="size-4" aria-hidden="true" />
            查询
          </Button>
        </form>
      </Card>
      {params.message && <Alert role="status">{params.message}</Alert>}
      {!list.length && (
        <Card className="px-4 py-8 text-center text-zinc-600 dark:text-zinc-400">
          暂无匹配订单
        </Card>
      )}
      {list.map((row) => {
        const attempts = parts.filter((p) => p.orderId === row.id)
        const paid = attempts
          .filter((p) => p.paidAt)
          .reduce((n, p) => n + p.amount, 0)
        return (
          <Card as="article" key={row.id} className="min-w-0 wrap-anywhere">
            <div className="space-y-4 p-4 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 space-y-2">
                  <h2 className="text-base font-semibold">{row.name}</h2>
                  <div className="flex flex-wrap gap-2">
                    <Badge variant={row.paidAt ? 'default' : 'secondary'}>
                      {row.paidAt ? '已付完' : paid ? '已付第一笔' : '未付'}
                    </Badge>
                    <Badge variant={row.unlockedAt ? 'default' : 'outline'}>
                      {row.unlockedAt ? '已解锁' : '未解锁'}
                    </Badge>
                    {row.refundRequestedAt && (
                      <Badge variant={row.refundedAt ? 'secondary' : 'offer'}>
                        {row.refundedAt ? '已退款' : '退款确认中，请核实后重试'}
                      </Badge>
                    )}
                  </div>
                </div>
                <div className="tabular-nums sm:text-right">
                  <p className="text-lg font-semibold">¥{yuan(row.amount)}</p>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400">
                    分笔已付 ¥{yuan(paid)}
                  </p>
                </div>
              </div>
              <dl className="grid min-w-0 gap-3 text-xs sm:grid-cols-2">
                <div>
                  <dt className="text-zinc-600 dark:text-zinc-400">订单号</dt>
                  <dd className="mt-1 font-mono">{row.id}</dd>
                </div>
                <div>
                  <dt className="text-zinc-600 dark:text-zinc-400">下单时间</dt>
                  <dd className="mt-1 tabular-nums">
                    {chinaTime(row.createdAt)}（北京时间）
                  </dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-zinc-600 dark:text-zinc-400">
                    买家邮箱与用户 ID
                  </dt>
                  <dd className="mt-1 flex flex-wrap gap-x-3 gap-y-1">
                    <span>{row.email}</span>
                    <span className="text-zinc-600 dark:text-zinc-400">
                      {row.userId}
                    </span>
                  </dd>
                </div>
              </dl>
            </div>
            <Separator />
            <details className="group px-4 sm:px-5">
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 py-2 font-medium [&::-webkit-details-marker]:hidden">
                分笔记录与订单操作
                <ChevronDown
                  aria-hidden="true"
                  className="size-4 shrink-0 text-zinc-500 group-open:rotate-180"
                />
              </summary>
              <div className="space-y-4 pb-5">
                <section className="space-y-2 rounded-lg bg-zinc-50 p-3 dark:bg-zinc-800/70">
                  <h3 className="font-medium">分笔记录</h3>
                  {!attempts.length && (
                    <p className="text-zinc-600 dark:text-zinc-400">
                      暂无分笔记录
                    </p>
                  )}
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
                </section>
                <div className="space-y-1 text-xs text-zinc-600 dark:text-zinc-400">
                  {events
                    .filter((e) => e.orderId === row.id)
                    .map((e) => (
                      <p key={e.id}>
                        {chinaTime(e.createdAt)} · {e.action} · {e.actor}
                      </p>
                    ))}
                </div>
                {!row.refundedAt && (
                  <form
                    action={handle}
                    className="flex flex-wrap items-center gap-3"
                  >
                    <input type="hidden" name="id" value={row.id} />
                    <label className="flex w-full items-center gap-2">
                      <input
                        type="checkbox"
                        className="size-4 shrink-0 accent-emerald-700 dark:accent-emerald-400"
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
              </div>
            </details>
          </Card>
        )
      })}
      {(page > 1 || rows.length > 20) && (
        <nav
          aria-label="订单分页"
          className="flex flex-wrap items-center justify-end gap-2"
        >
          <span className="mr-2 text-zinc-600 tabular-nums dark:text-zinc-400">
            第 {page} 页
          </span>
          {page > 1 && (
            <Button asChild variant="outline">
              <Link href={href(page - 1)}>上一页</Link>
            </Button>
          )}
          {rows.length > 20 && (
            <Button asChild variant="outline">
              <Link href={href(page + 1)}>下一页</Link>
            </Button>
          )}
        </nav>
      )}
    </div>
  )
}
