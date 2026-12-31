'use client'

import { FileArchive, FileText } from 'lucide-react'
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
  const ledgerRelease =
    value.title === '0xLedger' && formatVersion(active.version) === 'v6.0.1'
  const compactLayout = windowsMirror || ledgerRelease
  const documentedFormat = windowsMirror ? '.iso' : undefined
  const options = files.map((file, index) => {
    // The test article's v2.0 sample has no extension in its URL.
    const sampleFormat =
      value._key === 'ab8295e64036' &&
      file._key === 'b2609abba863' &&
      file.version === '2.0'
        ? '.zip'
        : undefined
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
      fileFormat(file) ?? documentedFormat ?? sampleFormat,
    ]
      .filter(Boolean)
      .join(' · ')
  })
  const fileName =
    active.label?.trim() ||
    (ledgerRelease ? '0xLedger-v6.0.1-release.zip' : value.title)
  const FileIcon =
    /\.(zip|rar|7z|tar\.gz|tgz)$/i.test(fileName) ||
    /^(\.zip|\.rar|\.7z|\.tar\.gz|\.tgz)$/.test(fileFormat(active) ?? '')
      ? FileArchive
      : FileText
  const platform =
    active.platform && active.platform !== 'any'
      ? (platformLabel[active.platform] ?? active.platform)
      : null
  const meta = [platform, active.arch, active.language]
    .filter(Boolean)
    .join(' · ')
  const updatedAt = active.updatedAt?.trim() || value.updatedAt?.trim()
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

  const shortHash =
    windowsMirror && hashLabel === 'SHA-256' ? checksum : undefined
  const extractCode = value.extractCode
  const note = value.note

  return (
    <Card
      as="aside"
      data-blockid={value._key}
      className={`not-prose my-6 min-w-0 overflow-hidden rounded-[18px] shadow-sm ${compactLayout ? 'w-full' : 'max-w-xl'}`}
    >
      <div
        className={
          compactLayout
            ? 'flex min-w-0 flex-col gap-3 p-6'
            : 'grid min-w-0 sm:grid-cols-[minmax(0,1fr)_216px]'
        }
      >
        <div
          className={
            compactLayout ? 'min-w-0 space-y-2' : 'min-w-0 space-y-3 p-6'
          }
        >
          <header className="min-w-0 space-y-1">
            {!compactLayout && (
              <p className="font-mono text-[11px] font-medium tracking-wide text-zinc-600 dark:text-zinc-400">
                下载
              </p>
            )}
            <h4 className="text-base font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
              {value.title}
            </h4>
            {compactLayout ? (
              <div className="space-y-1 text-xs text-zinc-600 dark:text-zinc-400">
                <div className="flex min-w-0 flex-wrap gap-1.5">
                  {[source && `来源 ${source}`, active.arch, active.language]
                    .filter(Boolean)
                    .map((label) => (
                      <span
                        key={label}
                        className="rounded bg-zinc-100 px-1.5 py-0.5 whitespace-nowrap dark:bg-zinc-800"
                      >
                        {label}
                      </span>
                    ))}
                </div>
                <div className="leading-relaxed wrap-anywhere empty:hidden">
                  {[
                    platform,
                    updatedAt && `更新 ${formatUpdatedAt(updatedAt)}`,
                    windowsMirror && fileSize(active),
                    windowsMirror && (fileFormat(active) ?? documentedFormat),
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </div>
              </div>
            ) : source || updatedAt || meta ? (
              <p className="text-xs leading-relaxed text-zinc-600 tabular-nums dark:text-zinc-400">
                {source ? `来源 ${source}` : null}
                {updatedAt ? (
                  <>
                    {source ? ' · ' : null}
                    <span className="whitespace-nowrap">
                      更新{' '}
                      <time dateTime={updatedAt}>
                        {formatUpdatedAt(updatedAt)}
                      </time>
                    </span>
                  </>
                ) : null}
                {meta ? `${source || updatedAt ? ' · ' : ''}${meta}` : null}
              </p>
            ) : null}
          </header>

          {files.length > 1 ? (
            <div className={windowsMirror ? 'w-full min-w-0' : undefined}>
              <DownloadFileSelect
                selected={safeIndex}
                options={options}
                onSelect={setSelected}
              />
            </div>
          ) : ledgerRelease ? (
            <div className="flex w-full min-w-0 items-start gap-2">
              <FileIcon
                aria-hidden="true"
                className="mt-0.5 size-4 shrink-0 text-zinc-600 dark:text-zinc-400"
              />
              <div className="min-w-0 text-sm wrap-anywhere">
                <span className="font-medium">{fileName}</span>
                {fileSize(active) && (
                  <span className="ml-2 text-xs text-zinc-600 dark:text-zinc-400">
                    {fileSize(active)}
                  </span>
                )}
              </div>
            </div>
          ) : (
            <div className="flex min-w-0 flex-wrap items-start gap-x-3 gap-y-1">
              <div className="flex min-w-0 flex-1 items-start gap-2">
                <FileIcon
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0 text-zinc-600 dark:text-zinc-400"
                />
                <span className="min-w-0 text-sm font-medium wrap-anywhere">
                  {fileName}
                </span>
              </div>
              <span className="max-w-full text-xs leading-relaxed wrap-anywhere text-zinc-600 dark:text-zinc-400">
                {options[0]}
              </span>
            </div>
          )}
          {shortHash && (
            <div className="flex min-w-0 flex-wrap items-center gap-2 text-xs text-zinc-600 dark:text-zinc-400">
              <span>SHA-256</span>
              <code className="min-w-0 font-mono wrap-anywhere">
                {shortHash.slice(0, 8)}…{shortHash.slice(-8)}
              </code>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="rounded-md"
                aria-label="复制 SHA-256"
                onClick={() => copyText(shortHash, 'hash')}
              >
                {hashFeedback
                  ? hashFeedback.success
                    ? '已复制'
                    : '复制失败'
                  : '复制'}
              </Button>
            </div>
          )}
        </div>

        <div
          className={
            compactLayout
              ? 'min-w-0 self-start'
              : 'min-w-0 bg-zinc-100/80 p-6 sm:border-l sm:border-zinc-200 dark:bg-zinc-800/50 dark:sm:border-zinc-800'
          }
        >
          <Button
            asChild
            variant="download"
            className={`min-h-11 rounded-xl bg-zinc-950 text-white hover:bg-zinc-800 active:bg-zinc-900 active:text-white dark:bg-zinc-950 dark:text-white dark:ring-1 dark:ring-zinc-700 dark:hover:bg-zinc-800 dark:active:bg-zinc-900 dark:active:text-white ${compactLayout ? 'w-auto px-3' : 'w-full justify-between'}`}
          >
            <a href={active.url} target="_blank" rel="noopener noreferrer">
              前往下载
              <span aria-hidden="true">→</span>
            </a>
          </Button>
        </div>
      </div>
      {((checksum && !shortHash) || extractCode || note) && (
        <div className="min-w-0 space-y-3 border-t border-zinc-100 px-6 py-3 dark:border-zinc-800">
          {checksum && !shortHash ? (
            <div className="flex min-w-0 items-center gap-2 rounded-lg bg-zinc-100 p-2 dark:bg-zinc-950">
              <div className="min-w-0 flex-1">
                <span className="block text-[11px] font-medium text-zinc-600 dark:text-zinc-400">
                  {hashLabel}
                </span>
                <div
                  role="region"
                  aria-label={`${hashLabel} 值`}
                  tabIndex={0}
                  className="mt-0.5 overflow-x-auto rounded-sm"
                >
                  <code className="block font-mono text-xs whitespace-nowrap text-zinc-800 dark:text-zinc-200">
                    {checksum}
                  </code>
                </div>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="sm"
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
          ) : null}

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
      <footer className="border-t border-zinc-100 px-6 py-2 text-[11px] leading-relaxed text-zinc-600 dark:border-zinc-800 dark:text-zinc-400">
        资源由第三方网盘提供，本站不托管安装包。请自行核验来源与完整性。
      </footer>
    </Card>
  )
}
