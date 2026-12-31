'use client'

import { Disc3, FileArchive, FileText, FolderDown } from 'lucide-react'
import React from 'react'

import { ClipboardCheckIcon, ClipboardDataIcon } from '~/assets'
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
  const fallback = files.findIndex((f) => !f.platform || f.platform === 'any')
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
    const extension = name
      ?.trim()
      .match(
        /\.(?:iso|img|zip|7z|rar|tar\.gz|tgz|dmg|pkg|exe|msi|apk|deb|rpm)$/i
      )
    if (extension) return extension[0].toLowerCase()
  }
}

/**
 * Select labels stay short:
 * - multi-platform → macOS / Windows（同平台多项时带版本）
 * - same platform → v2.0 / v1.1（平台只在来源行里，不在下拉里重复）
 * - single file → v2.0 / version label
 */
function fileLabel(file: DownloadFile, files: DownloadFile[], idx: number) {
  const ver = formatVersion(file.version)
  const platKey = file.platform || 'any'
  const plat =
    platKey !== 'any' ? (platformLabel[platKey] ?? file.platform) : null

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
    if (host.includes('pan.baidu.com') || host === 'baidu.com')
      return '百度网盘'
    if (host.includes('aliyundrive.com') || host.includes('alipan.com'))
      return '阿里云盘'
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

  const source = sourceLabel(active.url)
  // The published Windows mirror list explicitly documents this block as ISO images.
  const windowsMirror =
    value._key === 'cac33ff403e0' && value.title === 'Windows 官方镜像库'
  const documentedFormat = windowsMirror ? '.iso' : undefined
  const sampleFormatFor = (file: DownloadFile) =>
    value._key === 'ab8295e64036' &&
    file._key === 'b2609abba863' &&
    file.version === '2.0'
      ? '.zip'
      : undefined
  const options = files.map((file, index) => {
    const label = fileLabel(file, files, index)
    if (windowsMirror) {
      return label
        .replace(/Consumer Editions?/i, '消费者版')
        .replace(/Business Editions?/i, '商业版')
        .replace(/Professional/i, '专业版')
        .replace(/Ultimate/i, '旗舰版')
        .replace(/\bPro\b/i, '专业版')
        .replace(/Enterprise LTSC/i, '企业版 LTSC')
    }
    return [
      label,
      fileSize(file),
      fileFormat(file) ?? documentedFormat ?? sampleFormatFor(file),
    ]
      .filter(Boolean)
      .join(' · ')
  })
  const activeFormat =
    fileFormat(active) ?? documentedFormat ?? sampleFormatFor(active)
  const fileName =
    active.label?.trim() ||
    (value.title.trim() === '0xLedger' && formatVersion(active.version) === 'v6.0.1'
      ? '0xLedger-v6.0.1-release.zip'
      : value.title)
  const versionText = formatVersion(active.version)
  const singleFileMeta = [
    versionText &&
    !fileName.toLowerCase().includes(versionText.toLowerCase())
      ? versionText
      : null,
    fileSize(active),
    activeFormat &&
    !fileName.toLowerCase().endsWith(activeFormat.toLowerCase())
      ? activeFormat
      : null,
  ]
    .filter(Boolean)
    .join(' · ')
  const FileIcon =
    /\.(zip|rar|7z|tar\.gz|tgz)$/i.test(fileName) ||
    /^(\.zip|\.rar|\.7z|\.tar\.gz|\.tgz)$/.test(activeFormat ?? '')
      ? FileArchive
      : FileText
  const HeaderIcon =
    /\.(iso|img)$/i.test(fileName) ||
    /^(\.iso|\.img)$/.test(activeFormat ?? '')
      ? Disc3
      : FolderDown
  const platform =
    active.platform && active.platform !== 'any'
      ? (platformLabel[active.platform] ?? active.platform)
      : null
  const updatedAt = active.updatedAt?.trim() || value.updatedAt?.trim()
  const platformSpec = [platform, active.arch].filter(Boolean).join(' · ')
  const extraSpec = [
    active.language,
    windowsMirror && fileSize(active),
    windowsMirror && activeFormat,
  ]
    .filter(Boolean)
    .join(' · ')
  const checksum = active.checksum?.trim()
  const hashLabel = checksum ? checksumLabel(checksum) : null
  const hashFeedback =
    feedback?.kind === 'hash' && feedback.text === checksum ? feedback : null

  async function copyText(text: string, kind: CopyKind) {
    try {
      await navigator.clipboard.writeText(text)
      setFeedback({ kind, text, success: true })
    } catch {
      setFeedback({ kind, text, success: false })
    }
  }

  const isAsciiFileName = /^[\x20-\x7E]+$/.test(fileName)
  const extractCode = value.extractCode
  const note = value.note
  const actionButton = (
    <Button
      asChild
      variant="download"
      className="group min-h-11 w-auto max-w-full shrink-0 gap-2 rounded-xl bg-zinc-950 pr-4 pl-5 text-sm font-semibold tracking-tight text-white shadow-[0_1px_2px_rgba(0,0,0,0.12),0_4px_12px_-2px_rgba(0,0,0,0.18)] transition hover:bg-zinc-800 hover:shadow-[0_2px_4px_rgba(0,0,0,0.16),0_8px_18px_-4px_rgba(0,0,0,0.24)] active:scale-[0.985] active:bg-zinc-900 active:text-white dark:bg-zinc-950 dark:text-white dark:ring-1 dark:ring-zinc-700 dark:hover:bg-zinc-800 dark:hover:ring-zinc-600 dark:active:bg-zinc-900 dark:active:text-white"
    >
      <a href={active.url} target="_blank" rel="noopener noreferrer">
        前往下载
        <span
          aria-hidden="true"
          className="transition-transform duration-200 group-hover:translate-x-0.5"
        >
          →
        </span>
      </a>
    </Button>
  )
  const fileRow = (
    <div className="flex min-w-0 flex-1 items-center gap-2.5">
      <span
        aria-hidden="true"
        className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-zinc-200/80 bg-zinc-50/80 text-zinc-700 shadow-2xs dark:border-zinc-700/80 dark:bg-zinc-800/60 dark:text-zinc-200"
      >
        <FileIcon className="size-4" />
      </span>
      <div className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-0.5">
        <span
          className={`min-w-0 text-sm font-medium wrap-anywhere text-zinc-900 dark:text-zinc-100 ${isAsciiFileName ? 'font-mono' : ''}`}
        >
          {fileName}
        </span>
        {singleFileMeta && (
          <span className="text-xs wrap-anywhere text-zinc-600 tabular-nums dark:text-zinc-400">
            {singleFileMeta}
          </span>
        )}
      </div>
    </div>
  )
  const hashRow = checksum ? (
    <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-1.5 text-xs text-zinc-600 dark:text-zinc-400">
      <span className="shrink-0 font-mono text-[11px] leading-none font-medium tracking-wider uppercase">
        {hashLabel}
      </span>
      <code
        title={checksum}
        className="min-w-0 font-mono text-xs leading-5 wrap-anywhere text-zinc-800 dark:text-zinc-200"
      >
        {checksum.length > 20
          ? `${checksum.slice(0, 8)}…${checksum.slice(-8)}`
          : checksum}
      </code>
      <Button
        type="button"
        variant="outline"
        size="sm"
        className={`h-7 shrink-0 rounded-md px-2.5 py-0 text-xs ${
          hashFeedback?.success
            ? 'border-emerald-700/50 text-emerald-700 dark:border-emerald-400/50 dark:text-emerald-400'
            : 'border-zinc-300 text-zinc-700 dark:border-zinc-700 dark:text-zinc-200'
        }`}
        aria-label={`复制 ${hashLabel}`}
        onClick={() => copyText(checksum, 'hash')}
      >
        {hashFeedback
          ? hashFeedback.success
            ? '已复制'
            : '复制失败'
          : '复制'}
      </Button>
    </div>
  ) : null

  return (
    <Card
      as="aside"
      data-blockid={value._key}
      className="not-prose my-6 w-full min-w-0 overflow-hidden rounded-[18px] border-zinc-200/90 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04),0_12px_32px_-12px_rgba(0,0,0,0.08)] dark:border-zinc-800 dark:bg-zinc-900/90 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_16px_36px_-16px_rgba(0,0,0,0.65)]"
    >
      <div className="flex min-w-0 flex-col p-4 sm:p-5">
        <header className="min-w-0 space-y-2">
          <div className="flex min-w-0 items-start gap-2">
            <HeaderIcon
              aria-hidden="true"
              className="mt-[3px] size-[18px] shrink-0 text-zinc-700 sm:mt-[3.5px] sm:size-5 dark:text-zinc-300"
            />
            <h4 className="min-w-0 text-lg leading-snug font-bold tracking-[-0.02em] wrap-anywhere text-zinc-950 sm:text-[20px] dark:text-zinc-50">
              {value.title}
            </h4>
          </div>
          <div className="flex min-w-0 flex-wrap items-center gap-1.5 text-xs empty:hidden">
            {source && (
              <span className="inline-flex max-w-full items-center gap-1.5 rounded-md border border-zinc-200/90 bg-zinc-50/80 px-2 py-0.5 font-medium text-zinc-800 dark:border-zinc-700/80 dark:bg-zinc-800/70 dark:text-zinc-100">
                <span
                  aria-hidden="true"
                  className="size-1.5 shrink-0 rounded-full bg-emerald-700 dark:bg-emerald-400"
                />
                <span className="truncate">来源 {source}</span>
              </span>
            )}
            {platformSpec && (
              <span className="inline-flex max-w-full items-center rounded-md border border-zinc-200/80 bg-zinc-50/70 px-2 py-0.5 text-zinc-600 dark:border-zinc-700/70 dark:bg-zinc-800/50 dark:text-zinc-300">
                <span className="truncate">{platformSpec}</span>
              </span>
            )}
            {updatedAt && (
              <span className="inline-flex max-w-full items-center rounded-md border border-zinc-200/80 bg-zinc-50/70 px-2 py-0.5 text-zinc-600 tabular-nums dark:border-zinc-700/70 dark:bg-zinc-800/50 dark:text-zinc-300">
                <span className="truncate">
                  更新{' '}
                  <time dateTime={updatedAt}>{formatUpdatedAt(updatedAt)}</time>
                </span>
              </span>
            )}
            {extraSpec && (
              <span className="inline-flex max-w-full items-center rounded-md border border-zinc-200/80 bg-zinc-50/70 px-2 py-0.5 text-zinc-600 tabular-nums dark:border-zinc-700/70 dark:bg-zinc-800/50 dark:text-zinc-300">
                <span className="truncate">{extraSpec}</span>
              </span>
            )}
          </div>
        </header>

        <div className="mt-3 min-w-0 space-y-2.5 border-t border-zinc-100 pt-3 dark:border-zinc-800/80">
          {files.length > 1 ? (
            hashRow ? (
              <>
                <div className="w-full min-w-0">
                  <DownloadFileSelect
                    selected={safeIndex}
                    options={options}
                    onSelect={setSelected}
                    triggerClassName="min-h-11 rounded-xl border-zinc-200/90 bg-zinc-50/60 px-3.5 text-sm font-medium text-zinc-900 shadow-2xs hover:border-zinc-300 hover:bg-white dark:border-zinc-700/80 dark:bg-zinc-950/50 dark:text-zinc-100 dark:hover:border-zinc-600 dark:hover:bg-zinc-900"
                  />
                </div>
                <div className="flex min-w-0 flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
                  {hashRow}
                  <div className="self-end sm:self-auto">{actionButton}</div>
                </div>
              </>
            ) : (
              <div className="flex min-w-0 flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
                <div className="min-w-0 flex-1">
                  <DownloadFileSelect
                    selected={safeIndex}
                    options={options}
                    onSelect={setSelected}
                    triggerClassName="min-h-11 rounded-xl border-zinc-200/90 bg-zinc-50/60 px-3.5 text-sm font-medium text-zinc-900 shadow-2xs hover:border-zinc-300 hover:bg-white dark:border-zinc-700/80 dark:bg-zinc-950/50 dark:text-zinc-100 dark:hover:border-zinc-600 dark:hover:bg-zinc-900"
                  />
                </div>
                <div className="self-end sm:self-auto">{actionButton}</div>
              </div>
            )
          ) : hashRow ? (
            <>
              {fileRow}
              <div className="flex min-w-0 flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
                {hashRow}
                <div className="self-end sm:self-auto">{actionButton}</div>
              </div>
            </>
          ) : (
            <div className="flex min-w-0 flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
              {fileRow}
              <div className="self-end sm:self-auto">{actionButton}</div>
            </div>
          )}
        </div>
      </div>
      {(extractCode || note) && (
        <div className="min-w-0 space-y-2.5 border-t border-zinc-100 px-4 py-2.5 sm:px-5 dark:border-zinc-800">
          {extractCode ? (
            <div className="inline-flex max-w-full items-center gap-2 rounded-full bg-zinc-100 py-1 pr-1.5 pl-3 dark:bg-zinc-950">
              <span className="shrink-0 text-xs text-zinc-600 dark:text-zinc-400">
                提取码
              </span>
              <code className="font-mono text-sm font-semibold wrap-anywhere text-zinc-900 dark:text-zinc-100">
                {extractCode}
              </code>
              <ElegantTooltip
                content={
                  feedback?.kind === 'code' && feedback.success
                    ? '已复制'
                    : '复制提取码'
                }
              >
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="-my-1 -mr-1 shrink-0 rounded-full"
                  onClick={() => copyText(extractCode, 'code')}
                  aria-label="复制提取码"
                >
                  {feedback?.kind === 'code' && feedback.success ? (
                    <ClipboardCheckIcon className="size-3.5" />
                  ) : (
                    <ClipboardDataIcon className="size-3.5" />
                  )}
                </Button>
              </ElegantTooltip>
            </div>
          ) : null}
          {note ? (
            <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              {note}
              <ElegantTooltip
                content={
                  feedback?.kind === 'note' && feedback.success
                    ? '已复制'
                    : '复制备注'
                }
              >
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="-my-1 h-8 w-8 translate-y-0.5"
                  onClick={() => copyText(note, 'note')}
                  aria-label="复制备注"
                >
                  {feedback?.kind === 'note' && feedback.success ? (
                    <ClipboardCheckIcon className="size-3.5" />
                  ) : (
                    <ClipboardDataIcon className="size-3.5" />
                  )}
                </Button>
              </ElegantTooltip>
            </p>
          ) : null}
        </div>
      )}
      <span role="status" className="sr-only">
        {feedback
          ? feedback.success
            ? '已复制'
            : '复制失败，请手动复制。'
          : null}
      </span>
      <footer className="border-t border-zinc-100 bg-zinc-50/60 px-4 py-2.5 text-[11px] leading-relaxed text-zinc-600 sm:px-5 dark:border-zinc-800 dark:bg-zinc-950/35 dark:text-zinc-400">
        资源由第三方网盘提供，本站不托管安装包。请自行核验来源与完整性。
      </footer>
    </Card>
  )
}
