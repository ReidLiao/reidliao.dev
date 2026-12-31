import { z } from 'zod'

import { client } from '~/sanity/lib/client'

import { cents } from './price'

export const sourceSchema = z.object({
  id: z.string().regex(/^[a-zA-Z0-9_-]{1,128}$/),
  product: z.string().regex(/^paid\.[a-zA-Z0-9_-]{1,110}$/),
  kind: z.enum(['article', 'download', 'resource']),
})

export type Source = z.infer<typeof sourceSchema>
export type Offer = {
  productId: string
  name: string
  amount: number
  kind: 'article' | 'download'
  path: string
}

function catalog() {
  const token = process.env.SANITY_API_READ_TOKEN
  if (!token) throw new Error('Missing server-side catalog token')
  return client.withConfig({ token, useCdn: false, perspective: 'published' })
}

export async function getOffer(source: Source): Promise<Offer | null> {
  const kind = source.kind === 'article' ? 'article' : 'download'
  const result = await catalog().fetch<{
    item?: { name: string; price: number }
    origin?: { slug?: string; price?: number }
  }>(
    `{
    "item": *[_type=="product" && _id==$product && kind==$kind && (
      (kind=="article" && count(body)>0) ||
      (kind=="download" && string::startsWith(quarkUrl, "https://pan.quark.cn/s/"))
    )][0]{name,price},
    "origin": *[_id==$id && (
      ($resource && _type=="resource" && paid==true && product._ref==$product) ||
      (!$resource && _type=="post" && publishedAt<=now() &&
        count(body[_type=="purchase" && kind==$kind && product._ref==$product])>0)
    )][0]{"slug":slug.current,price}
  }`,
    {
      id: source.id,
      product: source.product,
      resource: source.kind === 'resource',
      kind,
    },
    { cache: 'no-store' }
  )
  const { item, origin } = result
  if (!item?.name || !origin || (source.kind !== 'resource' && !origin.slug))
    return null
  const amount = cents(
    source.kind === 'resource' ? (origin.price ?? item.price) : item.price
  )
  if (!amount) return null
  const path =
    source.kind === 'resource'
      ? '/resources'
      : '/blog/' + encodeURIComponent(origin.slug ?? '')
  return {
    productId: source.product,
    kind,
    name: item.name,
    amount,
    path: path + '#buy-' + source.product,
  }
}

// 只有在调用方核实账号权益后，才能读取交付内容。
export async function delivery(productId: string, kind: string) {
  if (!/^paid\.[\w-]+$/.test(productId)) throw new Error('Invalid product')
  const item = await catalog().fetch<{
    body?: unknown[]
    quarkUrl?: string
  } | null>(
    `*[_type=="product" && _id==$productId && kind==$kind][0]{
      kind=="article" => {"body":body[_type!="purchase"]{..., _type=="image"=>{"url":asset->url,"lqip":asset->metadata.lqip,"dimensions":asset->metadata.dimensions}}},
      kind=="download" => {quarkUrl}
    }`,
    { productId, kind },
    { cache: 'no-store' }
  )
  if (kind === 'article' && item?.body?.length) return { body: item.body }
  if (
    kind === 'download' &&
    item?.quarkUrl &&
    /^https:\/\/pan\.quark\.cn\/s\/[^\s]+$/.test(item.quarkUrl)
  )
    return { link: item.quarkUrl }
  throw new Error('Delivery unavailable')
}
