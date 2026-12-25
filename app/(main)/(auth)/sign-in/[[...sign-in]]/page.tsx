import { SignIn } from '@clerk/nextjs'

import { Container } from '~/components/ui/Container'

export const metadata = {
  robots: { index: false, follow: true, googleBot: { index: false, follow: true } },
}

export default function Page() {
  return (
    <Container className="mt-24 flex items-center justify-center">
      <SignIn />
    </Container>
  )
}
