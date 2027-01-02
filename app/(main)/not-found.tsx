import type { Metadata } from 'next'

import { notFoundMetadata, NotFoundView } from '~/components/NotFoundView'
import { Container } from '~/components/ui/Container'

export const metadata: Metadata = notFoundMetadata

export default function MainNotFoundPage() {
  return (
    <Container className="mt-12 pb-24 sm:mt-20 sm:pb-16">
      <NotFoundView />
    </Container>
  )
}
