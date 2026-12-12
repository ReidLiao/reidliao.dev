export const resourceTitleColors = {
  default: { title: '默认（浅色黑、深色白）', className: 'text-zinc-900 dark:text-zinc-100' },
  red: { title: '红色', className: 'text-red-700 dark:text-red-400' },
  green: { title: '墨绿', className: 'text-emerald-700 dark:text-emerald-400' },
  blue: { title: '蓝色', className: 'text-blue-700 dark:text-blue-400' },
} as const

export type DownloadLink = { name: string; url: string }

export function getDownloadLinks(links?: Partial<DownloadLink>[] | null, legacyUrl?: string | null) {
  const byUrl = new Map<string, DownloadLink>()
  for (const link of links ?? []) {
    const url = link?.url?.trim()
    const name = link?.name?.trim()
    if (name && url && !byUrl.has(url)) byUrl.set(url, { name, url })
  }
  const url = legacyUrl?.trim()
  const result = [...byUrl.values()]
  if (url && !byUrl.has(url)) result.unshift({ name: '夸克网盘', url })
  return result
}

export function getFormats(formats?: string[] | null, legacyFormat?: string | null) {
  const clean = (items: string[]) => items.map((item) => item?.trim()).filter(Boolean)
  const current = clean(formats ?? [])
  return current.length ? current : clean(legacyFormat?.split(/[,，]/) ?? [])
}
