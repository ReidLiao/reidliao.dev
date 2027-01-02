export type ResourceTitleColor = 'default' | 'red' | 'green' | 'blue'

export const resourceTitleColors: Record<
  ResourceTitleColor,
  { title: string; className: string; dotClassName: string | null }
> = {
  default: {
    title: '默认（浅色黑、深色白）',
    className: 'text-zinc-900 dark:text-zinc-100',
    dotClassName: null,
  },
  red: {
    title: '红色',
    className: 'text-zinc-900 dark:text-zinc-100',
    dotClassName: 'bg-red-600 dark:bg-red-400',
  },
  green: {
    title: '墨绿',
    className: 'text-zinc-900 dark:text-zinc-100',
    dotClassName: 'bg-emerald-700 dark:bg-emerald-400',
  },
  blue: {
    title: '蓝色',
    className: 'text-zinc-900 dark:text-zinc-100',
    dotClassName: 'bg-blue-600 dark:bg-blue-400',
  },
}

export function getResourceTitleDotClassName(
  color?: string | null
): string | null {
  switch (color) {
    case 'red':
      return resourceTitleColors.red.dotClassName
    case 'green':
      return resourceTitleColors.green.dotClassName
    case 'blue':
      return resourceTitleColors.blue.dotClassName
    default:
      return null
  }
}

export type DownloadLink = { name: string; url: string }

export function getLinkHost(rawUrl: string): string {
  try {
    return new URL(rawUrl).hostname.replace(/^www\./i, '')
  } catch {
    return ''
  }
}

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
