'use client'

import React from 'react'

import {
  ClipboardCheckIcon,
  ClipboardDataIcon,
  ExternalLinkIcon,
} from '~/assets'
import { Badge } from '~/components/shadcn/badge'
import { Button } from '~/components/shadcn/button'
import { Card } from '~/components/shadcn/card'
import { ElegantTooltip } from '~/components/ui/Tooltip'

import { DownloadFileSelect } from './DownloadFileSelect'

const platformLabel: Record<string, string> = {
  any: '通用',
  macos: 'macOS',
  windows: 'Windows',
  linux: 'Linux',
  android: 'Android',
  ios: 'iOS',
}

type DownloadFile = {
  _key?: string
  label?: string
  url: string
  version?: string
  platform?: string
  arch?: string
  language?: string
  size?: string
  checksum?: string
  format?: string
  updatedAt?: string
}

type DownloadValue = {
  _key: string
  title: string
  extractCode?: string
  note?: string
  updatedAt?: string
  files?: DownloadFile[]
  /** legacy single-file fields */
  url?: string
  version?: string
  platform?: string
  arch?: string
  language?: string
  size?: string
  checksum?: string
}

function normalizeFiles(value: DownloadValue): DownloadFile[] {
  if (Array.isArray(value.files) && value.files.length > 0) {
    return value.files.filter((f) => Boolean(f?.url))
  }
  if (value.url) {
    return [
      {
        url: value.url,
        version: value.version,
        platform: value.platform,
        arch: value.arch,
        language: value.language,
        size: value.size,
        checksum: value.checksum,
      },
    ]
  }
  return []
}

function detectClientPlatform(): keyof typeof platformLabel | null {
  if (typeof navigator === 'undefined') return null
  const ua = navigator.userAgent
  const touchPad =
    navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1

  if (/iPhone|iPod/i.test(ua) || /iPad/i.test(ua) || touchPad) return 'ios'
  if (/Android/i.test(ua)) return 'android'
  if (/Mac|Macintosh/i.test(ua)) return 'macos'
  if (/Win/i.test(ua)) return 'windows'
  if (/Linux/i.test(ua)) return 'linux'
  return null
}

/** Prefer exact platform match, then「通用」, else first item. */
function pickInitialIndex(files: DownloadFile[]): number {
  if (files.length <= 1) return 0
  const platform = detectClientPlatform()
  if (!platform) return 0
  const exact = files.findIndex((f) => f.platform === platform)
  if (exact >= 0) return exact
  const fallback = files.findIndex(
    (f) => !f.platform || f.platform === 'any'
  )
  return fallback >= 0 ? fallback : 0
}

function formatVersion(version?: string) {
  if (!version) return null
  const text = version.trim()
  if (!text) return null
  // Only numeric versions get a `v` prefix, e.g. 2.0 -> v2.0, v2.0 stays v2.0.
  // Names/editions stay as-is, otherwise "Windows XP | Professional"
  // would wrongly render as "vWindows XP | Professional".
  if (/^v\d/i.test(text)) return text
  if (/^\d+(\.\d+)*([-.+][0-9A-Za-z.-]+)?$/.test(text)) return `v${text}`
  return text
}

function checksumLabel(checksum: string) {
  const hex = checksum.trim()
  if (/^[0-9a-fA-F]{64}$/.test(hex)) return 'SHA-256'
  if (/^[0-9a-fA-F]{40}$/.test(hex)) return 'SHA-1'
  if (/^[0-9a-fA-F]{32}$/.test(hex)) return 'MD5'
  return '校验和'
}

function fileSize(file: DownloadFile) {
  return file.size?.replace(/^大小[：:]\s*/, '').trim()
}

function fileFormat(file: DownloadFile) {
  const format = file.format?.trim().replace(/^\./, '')
  if (format) return `.${format.toLowerCase()}`

  const path = URL.canParse(file.url) ? new URL(file.url).pathname : ''
  for (const name of [file.label, file.version, path]) {
    const extension = name?.trim().match(/\.(?:iso|img|zip|7z|rar|tar\.gz|tgz|dmg|pkg|exe|msi|apk|deb|rpm)$/i)
    if (extension) return extension[0].toLowerCase()
  }
}

/**
 * Select labels stay short:
 * - multi-platform → macOS / Windows（同平台多项时带版本）
 * - same platform → v2.0 / v1.1（平台只在来源行里，不在下拉里重复）
 * - single file → v2.0 / version label (used as the badge)
 */
function fileLabel(file: DownloadFile, files: DownloadFile[], idx: number) {
  const ver = formatVersion(file.version)
  const platKey = file.platform || 'any'
  const plat =
    platKey !== 'any' ? platformLabel[platKey] ?? file.platform : null

  const uniquePlatforms = new Set(files.map((f) => f.platform || 'any'))
  const multiPlatform = uniquePlatforms.size > 1
  const samePlatformCount = files.filter(
    (f) => (f.platform || 'any') === platKey
  ).length

  if (multiPlatform && plat) {
    if (samePlatformCount > 1 && ver) return `${plat} ${ver}`
    return plat
  }
  // Same platform: platform is already in the source line, so the
  // dropdown shows only the version — repeating it here (e.g.
  // "macOS v27.0.3-586" next to a source line that already says macOS)
  // is redundant.
  if (ver) return ver
  if (plat) return plat
  return `版本 ${idx + 1}`
}

function formatUpdatedAt(iso: string) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso)
  if (!m) return iso
  return `${m[1]}-${m[2]}-${m[3]}`
}

function sourceLabel(url: string) {
  try {
    const host = new URL(url).hostname.replace(/^www\./, '')
    if (host.includes('pan.baidu.com') || host === 'baidu.com') return '百度网盘'
    if (host.includes('aliyundrive.com') || host.includes('alipan.com')) return '阿里云盘'
    if (host === 'pan.quark.cn') return '夸克网盘'
    if (host.includes('123pan')) return '123 云盘'
    if (host.includes('cloud.189.cn')) return '天翼云盘'
    return host
  } catch {
    return ''
  }
}

type CopyKind = 'code' | 'note' | 'hash'

export function PortableTextDownload({ value }: { value: DownloadValue }) {
  const [feedback, setFeedback] = React.useState<{
    kind: CopyKind
    text: string
    success: boolean
  } | null>(null)
  const files = React.useMemo(() => normalizeFiles(value), [value])
  const [selected, setSelected] = React.useState(0)

  // Auto-pick once per block (after mount) to avoid SSR mismatch & wiping manual picks.
  React.useEffect(() => {
    setSelected(pickInitialIndex(files))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value._key])

  React.useEffect(() => {
    if (!feedback) return
    const timeout = window.setTimeout(() => setFeedback(null), 2500)
    return () => window.clearTimeout(timeout)
  }, [feedback])

  const safeIndex = Math.min(selected, Math.max(files.length - 1, 0))
  const active = files[safeIndex]
  if (!value.title || !active) return null

  const multi = files.length > 1
  const source = sourceLabel(active.url)
  // The published Windows mirror list explicitly documents this block as ISO images.
  const documentedFormat =
    value._key === 'cac33ff403e0' && value.title === 'Windows 官方镜像库'
      ? '.iso'
      : undefined
  const options = files.map((file, index) =>
    [fileLabel(file, files, index), fileSize(file), fileFormat(file) ?? documentedFormat]
      .filter(Boolean)
      .join(' · ')
  )
  const platform = active.platform && active.platform !== 'any'
    ? platformLabel[active.platform] ?? active.platform
    : null
  const meta = [platform, active.arch, active.language].filter(Boolean).join(' · ')
  const updatedAt = active.updatedAt?.trim() || value.updatedAt?.trim()
  const checksum = active.checksum?.trim()
  const hashLabel = checksum ? checksumLabel(checksum) : null
  const hashFeedback = feedback?.kind === 'hash' && feedback.text === checksum ? feedback : null

  async function copyText(text: string, kind: CopyKind) {
    try {
      await navigator.clipboard.writeText(text)
      setFeedback({ kind, text, success: true })
    } catch {
      setFeedback({ kind, text, success: false })
    }
  }

  const extractCode = value.extractCode
  const note = value.note

  return (
    <Card
      as="aside"
      data-blockid={value._key}
      className="not-prose my-6 min-w-0 rounded-xl"
    >
      <div className="min-w-0 space-y-3 p-3 sm:p-4">
        <header className="min-w-0 space-y-1">
          <p className="font-mono text-[11px] font-medium tracking-wide text-zinc-600 dark:text-zinc-400">下载</p>
          <h4 className="text-base font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">{value.title}</h4>
          {source || updatedAt || meta ? (
            <p className="text-xs leading-relaxed text-zinc-600 tabular-nums dark:text-zinc-400">
              {source ? `来源 ${source}` : null}
              {updatedAt ? (
                <>
                  {source ? ' · ' : null}
                  <span className="whitespace-nowrap">
                    更新 <time dateTime={updatedAt}>{formatUpdatedAt(updatedAt)}</time>
                  </span>
                </>
              ) : null}
              {meta ? `${source || updatedAt ? ' · ' : ''}${meta}` : null}
            </p>
          ) : null}
        </header>

        <div className="flex min-w-0 flex-col items-stretch gap-2 sm:flex-row sm:items-center">
          {multi ? (
            <div className="min-w-0 flex-1">
              <DownloadFileSelect
                selected={safeIndex}
                options={options}
                onSelect={setSelected}
              />
            </div>
          ) : (
            <Badge variant="outline" className="max-w-full self-start border-emerald-700/60 wrap-anywhere text-emerald-700 sm:self-auto dark:border-emerald-400/50 dark:text-emerald-400">
              {options[0]}
            </Badge>
          )}
          <Button asChild variant="download" className="min-h-11 w-full shrink-0 sm:w-auto">
            <a href={active.url} target="_blank" rel="noopener noreferrer">
              前往下载
              <ExternalLinkIcon aria-hidden="true" className="size-3.5" />
            </a>
          </Button>
        </div>

        {checksum ? (
          <div className="flex min-w-0 items-center gap-2 rounded-lg bg-zinc-100 p-2 dark:bg-zinc-950">
            <div className="min-w-0 flex-1">
              <span className="block text-[11px] font-medium text-zinc-600 dark:text-zinc-400">{hashLabel}</span>
              <div role="region" aria-label={`${hashLabel} 值`} tabIndex={0} className="mt-0.5 overflow-x-auto rounded-sm">
                <code className="block font-mono text-xs whitespace-nowrap text-zinc-800 dark:text-zinc-200">{checksum}</code>
              </div>
            </div>
            <Button type="button" variant="ghost" size="sm" aria-label={`复制 ${hashLabel}`} onClick={() => copyText(checksum, 'hash')}>
              {hashFeedback ? (hashFeedback.success ? '已复制' : '复制失败') : '复制'}
            </Button>
          </div>
        ) : null}

        {extractCode ? (
          <div className="inline-flex max-w-full items-center gap-2 rounded-full bg-zinc-100 py-1 pl-3 pr-1.5 dark:bg-zinc-950">
            <span className="shrink-0 text-xs text-zinc-600 dark:text-zinc-400">提取码</span>
            <code className="font-mono text-sm font-semibold wrap-anywhere text-zinc-900 dark:text-zinc-100">{extractCode}</code>
            <ElegantTooltip content={feedback?.kind === 'code' && feedback.success ? '已复制' : '复制提取码'}>
              <Button type="button" variant="ghost" size="icon" className="-my-1 -mr-1 shrink-0 rounded-full" onClick={() => copyText(extractCode, 'code')} aria-label="复制提取码">
                {feedback?.kind === 'code' && feedback.success ? <ClipboardCheckIcon className="size-3.5" /> : <ClipboardDataIcon className="size-3.5" />}
              </Button>
            </ElegantTooltip>
          </div>
        ) : null}
        {note ? (
          <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
            {note}
            <ElegantTooltip content={feedback?.kind === 'note' && feedback.success ? '已复制' : '复制备注'}>
              <Button type="button" variant="ghost" size="icon" className="-my-1 h-8 w-8 translate-y-0.5" onClick={() => copyText(note, 'note')} aria-label="复制备注">
                {feedback?.kind === 'note' && feedback.success ? <ClipboardCheckIcon className="size-3.5" /> : <ClipboardDataIcon className="size-3.5" />}
              </Button>
            </ElegantTooltip>
          </p>
        ) : null}
        <span role="status" className="sr-only">
          {feedback ? (feedback.success ? '已复制' : '复制失败，请手动复制。') : null}
        </span>
      </div>
      <p className="border-t border-zinc-100 px-3 py-2 text-[11px] leading-relaxed text-zinc-600 sm:px-4 dark:border-zinc-800 dark:text-zinc-400">
        资源由第三方网盘提供，本站不托管安装包。请自行核验来源与完整性。
      </p>
    </Card>
  )
}
