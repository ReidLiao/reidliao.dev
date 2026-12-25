import { clsxm } from '@zolplay/utils'
import Image, { type ImageProps } from 'next/image'

const siteAvatar = '/avatar-clean.webp?v=6'

export const avatarRingClassName = 'ring-[3px] ring-white shadow-[0_2px_6px_rgba(0,0,0,0.16)] dark:ring-zinc-800'

type AvatarPictureProps = Pick<ImageProps, 'priority' | 'unoptimized'> & {
  src?: string | null
  alt?: string
  size: number
  className: string
  outlined?: boolean
}

export function AvatarPicture({
  src = siteAvatar,
  alt = '',
  size,
  className,
  outlined = false,
  ...props
}: AvatarPictureProps) {
  return (
    <span className={clsxm(
      'block aspect-square shrink-0 overflow-hidden rounded-full',
      src && outlined && avatarRingClassName,
      className
    )}>
      {src && (
        <Image
          src={src}
          alt={alt}
          width={size}
          height={size}
          className="block size-full object-cover"
          {...props}
          unoptimized={src === siteAvatar || props.unoptimized}
        />
      )}
    </span>
  )
}
