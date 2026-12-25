import Image, { type ImageProps } from 'next/image'

import { cdnImageSrc } from '~/lib/cdn-image'

const widths = {
  gallery: [160, 240, 320, 480, 640, 828, 1080],
  card: [320, 384, 512, 672, 828, 1080, 1344],
  cover: [384, 640, 806, 1080, 1280, 1612],
}

type Props = Omit<ImageProps, 'src' | 'quality'> & {
  src: string
  variant: keyof typeof widths
  quality: number
}

export function ResponsiveSanityImage({
  src,
  variant,
  sizes,
  quality,
  alt,
  ...props
}: Props) {
  // Sanity 文件名末尾包含原图尺寸，避免把同一张图标成多个更大的宽度。
  const original = Number(src?.match(/-(\d+)x\d+\.[a-z0-9]+(?:[?#]|$)/i)?.[1])
  const candidates = widths[variant]
  const limit = Math.min(
    original || Infinity,
    candidates[candidates.length - 1]
  )
  const imageUrl = (width: number) => cdnImageSrc(src, { width, quality })
  const srcSet = [...candidates.filter((width) => width < limit), limit]
    .map((width) => `${imageUrl(width)} ${width}w`)
    .join(', ')

  return (
    <picture className="absolute inset-0">
      <source sizes={sizes} srcSet={srcSet} />
      <Image {...props} src={imageUrl(limit)} alt={alt} unoptimized />
    </picture>
  )
}
