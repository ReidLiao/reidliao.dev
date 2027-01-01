import { type Project } from '~/sanity/schemas/project'

export type VpsSectionKind = 'active' | 'offers' | 'storage' | 'other'

export type VpsSpecItem = {
  label: string
  value: string
}

export type ResolvedVpsProject = {
  project: Project
  sectionKey: string
  sectionKind: VpsSectionKind
  isFeatured: boolean
  badgeText?: string
  badgeVariant: 'default' | 'offer' | 'secondary'
  specs: VpsSpecItem[]
  displayHost: string
  ctaLabel: string
}

export type VpsSection = {
  id: string
  title: string
  subtitle?: string
  kind: VpsSectionKind
  items: ResolvedVpsProject[]
}

type LegacyProjectDefaults = {
  legacySectionKind: Exclude<VpsSectionKind, 'other'>
  usage: string
  region: string
  highlight: string
}

const LEGACY_MIXED_GROUP = 'VPS / 服务器'
const OFFER_BADGES = new Set(['优惠', '限时', '长效优惠'])
const ACTIVE_BADGE = '本站在用'

const SECTION_META: Record<
  Exclude<VpsSectionKind, 'other'>,
  { id: string; title: string; subtitle: string }
> = {
  active: {
    id: 'vps-active-nodes',
    title: '本站在用',
    subtitle: '当前实际承载本站与配套服务的生产节点，按真实运行体验持续维护。',
  },
  offers: {
    id: 'vps-cloud-offers',
    title: '云厂商长效优惠',
    subtitle: '同一服务商的不同官方活动会场按用途区分，适合新购、续费或测试环境按需比价。',
  },
  storage: {
    id: 'vps-object-storage',
    title: '对象存储',
    subtitle: '适合静态资源分发与媒体备份，建议与主力服务器同地域搭配以省去内网流量费。',
  },
}

// 仅用于兼容现有未迁移到新字段的旧数据；新增服务商完全由 Sanity 的 group / badge / 可选规格字段驱动。
const LEGACY_PROJECT_DEFAULTS: Record<string, LegacyProjectDefaults> = {
  腾讯云: {
    legacySectionKind: 'active',
    usage: '主站生产环境',
    region: '香港节点 · Ubuntu',
    highlight: '2 核 2G 轻量应用',
  },
  DMIT: {
    legacySectionKind: 'active',
    usage: '辅助服务运行',
    region: '洛杉矶 · CN2 GIA',
    highlight: '晚高峰稳定不掉速',
  },
  腾讯云特惠专区: {
    legacySectionKind: 'offers',
    usage: '全线新购折扣',
    region: '多地域可选',
    highlight: '低至 0.7 折起',
  },
  腾讯云买赠专区: {
    legacySectionKind: 'offers',
    usage: '买赠与多年付',
    region: '轻量 / CVM / GPU',
    highlight: '买 1 年送 3 个月',
  },
  阿里云云小站: {
    legacySectionKind: 'offers',
    usage: '建站 / 测试低价',
    region: '多地域可选',
    highlight: '2 核 2G 年付 38 元起',
  },
  '阿里云 OSS': {
    legacySectionKind: 'storage',
    usage: '图片与视频备份',
    region: '同地域内网免流',
    highlight: '12 个 9 可靠性',
  },
  '腾讯云 COS': {
    legacySectionKind: 'storage',
    usage: '图片与视频备份',
    region: '同地域内网免流',
    highlight: '约 0.12 元/GB/月',
  },
}

const KNOWN_REDIRECT_HOSTS: Record<string, string> = {
  'curl.qcloud.com': 'cloud.tencent.com',
  'dashi.aliyun.com': 'aliyun.com',
}

export function safeParseHostname(rawUrl?: string | null): string {
  if (!rawUrl) return ''
  try {
    return new URL(rawUrl).hostname.replace(/^www\./i, '')
  } catch {
    return ''
  }
}

export function isValidHttpUrl(rawUrl?: string | null): rawUrl is string {
  if (!rawUrl) return false
  try {
    const parsed = new URL(rawUrl)
    return parsed.protocol === 'http:' || parsed.protocol === 'https:'
  } catch {
    return false
  }
}

function formatDisplayHost(rawUrl?: string | null): string {
  const host = safeParseHostname(rawUrl)
  if (!host) return ''
  return KNOWN_REDIRECT_HOSTS[host] ?? host
}

function resolveSection(
  trimmedGroup: string,
  trimmedBadge: string,
  legacyDefaults?: LegacyProjectDefaults
): { kind: VpsSectionKind; key: string } {
  // 1. 显式分组与「本站在用」徽章始终优先（确保后台新增或改分组立即生效）
  if (trimmedGroup === SECTION_META.active.title || trimmedBadge === ACTIVE_BADGE) {
    return { kind: 'active', key: SECTION_META.active.title }
  }
  if (trimmedGroup === SECTION_META.offers.title) {
    return { kind: 'offers', key: SECTION_META.offers.title }
  }
  if (trimmedGroup === SECTION_META.storage.title) {
    return { kind: 'storage', key: SECTION_META.storage.title }
  }

  // 2. 后台填写了其他自定义分组（非历史混合分组）时直接按该分组新建分区
  if (trimmedGroup && trimmedGroup !== LEGACY_MIXED_GROUP) {
    return { kind: 'other', key: trimmedGroup }
  }

  // 3. 历史混合分组「VPS / 服务器」或留空时，按优惠徽章归入优惠区
  if (OFFER_BADGES.has(trimmedBadge)) {
    return { kind: 'offers', key: SECTION_META.offers.title }
  }

  // 4. 仅当处于未迁移的历史混合分组或留空时，对既有 7 张卡做兜底归类
  if (legacyDefaults) {
    return {
      kind: legacyDefaults.legacySectionKind,
      key: SECTION_META[legacyDefaults.legacySectionKind].title,
    }
  }

  // 5. 全新条目留空分组或沿用「VPS / 服务器」且无优惠/在用徽章时，保留原分组名或归入“其他服务”
  return { kind: 'other', key: trimmedGroup || '其他服务' }
}

function resolveBadge(
  trimmedBadge: string,
  sectionKind: VpsSectionKind
): { text?: string; variant: 'default' | 'offer' | 'secondary' } {
  if (sectionKind === 'active') {
    return {
      text: trimmedBadge === ACTIVE_BADGE ? trimmedBadge : ACTIVE_BADGE,
      variant: 'default',
    }
  }

  if (OFFER_BADGES.has(trimmedBadge)) {
    return { text: trimmedBadge, variant: 'offer' }
  }

  if (sectionKind === 'offers') {
    // 优惠分区内若仍保留旧「推荐」或未填徽章，统一收敛为琥珀色优惠标识，不稀释墨绿在用信号
    return {
      text: !trimmedBadge || trimmedBadge === '推荐' ? '长效优惠' : trimmedBadge,
      variant: 'offer',
    }
  }

  if (trimmedBadge) {
    return { text: trimmedBadge, variant: 'secondary' }
  }

  return { text: undefined, variant: 'secondary' }
}

function resolveProject(project: Project): ResolvedVpsProject {
  const trimmedName = project.name.trim()
  const trimmedGroup = project.group?.trim() || ''
  const trimmedBadge = project.badge?.trim() || ''
  const legacyDefaults = LEGACY_PROJECT_DEFAULTS[trimmedName]

  const section = resolveSection(trimmedGroup, trimmedBadge, legacyDefaults)

  const usage = project.usage?.trim() || legacyDefaults?.usage
  const region = project.region?.trim() || legacyDefaults?.region
  const highlight = project.highlight?.trim() || legacyDefaults?.highlight

  const specs: VpsSpecItem[] = [
    ...(usage ? [{ label: '适用场景', value: usage }] : []),
    ...(region ? [{ label: '区域 / 线路', value: region }] : []),
    ...(highlight ? [{ label: '核心特点 / 参考', value: highlight }] : []),
  ]

  const badge = resolveBadge(trimmedBadge, section.kind)
  const displayHost = formatDisplayHost(project.url)
  const ctaLabel =
    section.kind === 'active'
      ? '查看同款'
      : section.kind === 'offers'
        ? '前往活动页'
        : '前往查看'

  return {
    project,
    sectionKey: section.key,
    sectionKind: section.kind,
    isFeatured: section.kind === 'active',
    badgeText: badge.text,
    badgeVariant: badge.variant,
    specs,
    displayHost,
    ctaLabel,
  }
}

export function buildVpsSections(rawProjects: Array<Project | null | undefined>): {
  sections: VpsSection[]
  activeCount: number
  totalCount: number
} {
  const validProjects = rawProjects.filter((item): item is Project =>
    Boolean(item?._id && item.name)
  )

  const buckets: Record<Exclude<VpsSectionKind, 'other'>, ResolvedVpsProject[]> = {
    active: [],
    offers: [],
    storage: [],
  }
  const otherGroups = new Map<string, ResolvedVpsProject[]>()

  for (const project of validProjects) {
    const resolved = resolveProject(project)
    if (resolved.sectionKind === 'other') {
      const list = otherGroups.get(resolved.sectionKey) ?? []
      list.push(resolved)
      otherGroups.set(resolved.sectionKey, list)
    } else {
      buckets[resolved.sectionKind].push(resolved)
    }
  }

  const sections: VpsSection[] = []

  for (const kind of ['active', 'offers', 'storage'] as const) {
    const items = buckets[kind]
    if (items.length === 0) continue
    sections.push({
      id: SECTION_META[kind].id,
      title: SECTION_META[kind].title,
      subtitle: SECTION_META[kind].subtitle,
      kind,
      items,
    })
  }

  let otherIndex = 0
  for (const [title, items] of otherGroups.entries()) {
    sections.push({
      id: `vps-group-other-${otherIndex++}`,
      title,
      kind: 'other',
      items,
    })
  }

  return {
    sections,
    activeCount: buckets.active.length,
    totalCount: validProjects.length,
  }
}
