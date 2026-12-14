import { clsxm } from '@zolplay/utils'
import Image from 'next/image'

const ACCOUNT_NAME = '青柠夜栈'
const ACCOUNT_BIO =
  '<开发者/>、架构师、软件迷、自建者。专注全栈开发、云端架构与系统运维。'

export const wechatCardWidth = 'max-w-xl lg:max-w-[calc(var(--container-5xl)*2/3)]'

export function WechatQrCode() {
  return (
    <div className="w-fit shrink-0 rounded-xl bg-white p-1 shadow-xs ring-1 ring-zinc-900/5 dark:bg-white/95 dark:shadow-none dark:ring-1 dark:ring-white/15">
      <Image
        src="/wechat-qrcode.png"
        alt={`${ACCOUNT_NAME} 微信公众号二维码`}
        width={112}
        height={112}
        className="mx-auto block size-[112px] rounded-lg"
        priority
      />
    </div>
  )
}

export function WechatSubscribe({
  className,
}: {
  className?: string
}) {
  return (
    <aside
      className={clsxm(
        'rounded-2xl border border-zinc-100 dark:border-zinc-700/40',
        'w-full p-5',
        wechatCardWidth,
        className
      )}
    >
      <div className="flex flex-wrap items-center justify-center gap-4 text-center">
        <WechatQrCode />

        <div className="min-w-0 flex-auto basis-44 text-left">
          <p className="mt-4 text-sm leading-[1.75] text-balance text-zinc-700 dark:text-zinc-300">
            {ACCOUNT_BIO}
          </p>
          <p className="mt-4 text-[13px] leading-relaxed text-balance text-zinc-500 dark:text-zinc-400">
            微信扫一扫即可关注，获取技术折腾与运维笔记更新。
          </p>
          <p className="mt-2 text-xs tracking-wide text-zinc-500 dark:text-zinc-400">
            Tech · Life · Share
          </p>
        </div>
      </div>
    </aside>
  )
}
