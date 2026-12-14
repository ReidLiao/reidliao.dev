import * as React from 'react'

import { emailConfig } from '../config/email'
import { Img } from './_components'

export function EmailAvatar({
  src = `${emailConfig.baseUrl}/avatar-email.png?v=6`,
  alt = '',
  size,
  centered = false,
}: {
  src?: string
  alt?: string
  size: number
  centered?: boolean
}) {
  return (
    <span
      className="email-avatar"
      style={{
        display: 'block',
        boxShadow: '0 0 0 3px #fff',
        width: size,
        height: size,
        borderRadius: '50%',
        overflow: 'hidden',
        margin: centered ? '0 auto' : undefined,
      }}
    >
      <Img
        src={src}
        alt={alt}
        width={size}
        height={size}
        style={{
          display: 'block',
          width: size,
          height: size,
          borderRadius: '50%',
          objectFit: 'cover',
        }}
      />
    </span>
  )
}
