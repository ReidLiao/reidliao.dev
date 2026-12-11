import { Download } from 'lucide-react'
import Link from 'next/link'

import { Alert, AlertTitle } from '~/components/shadcn/alert'

export function ResourceDownloadTips({ tips }: { tips: string[] }) {
  return (
    <Alert
      variant="info"
      aria-labelledby="download-tips-title"
      className="mt-5 border-zinc-200 border-l-2 border-l-emerald-700! bg-white text-sm leading-relaxed dark:border-zinc-800 dark:border-l-emerald-400! dark:bg-zinc-900"
    >
      <AlertTitle id="download-tips-title" className="mb-2 flex items-center gap-2 text-emerald-700 dark:text-emerald-400">
        <Download aria-hidden="true" className="size-4 shrink-0" />
        下载提示
      </AlertTitle>
      <ol className="list-decimal space-y-1.5 pl-5 text-zinc-700 marker:font-bold dark:text-zinc-300">
        <li>
          资源通过夸克网盘分享，本站不托管文件。关于分发方式的说明，请查看<Link
            href="/about#download-strategy"
            className="font-medium text-emerald-700 underline underline-offset-4 dark:text-emerald-400"
          >下载策略</Link>。
        </li>
        {tips.map((tip, index) => (
          <li key={`${index}-${tip}`}>{tip}</li>
        ))}
      </ol>
    </Alert>
  )
}
