import { clsxm } from '@zolplay/utils'
import Link from 'next/link'
import { type ComponentProps } from 'react'

import { AvatarPicture } from './AvatarPicture'

export function Avatar({
  large = false,
  className,
  href = '/',
  ...props
}: Omit<ComponentProps<typeof Link>, 'href'> & {
  large?: boolean
  href?: string
}) {
  return (
    <Link
      aria-label="主页"
      className={clsxm('pointer-events-auto block rounded-full', className)}
      href={href}
      {...props}
    >
      <AvatarPicture
        alt="青柠夜栈"
        outlined
        size={large ? 64 : 40}
        className={large ? 'size-16' : 'size-10'}
        priority={large}
      />
    </Link>
  )
}
