import * as React from 'react'

import { EmailAvatar } from './_Avatar'
import {
  Body,
  Container,
  Head,
  Hr,
  Html,
  Link,
  Preview,
  Section,
  Tailwind,
  Text,
} from './_components'

export default function Layout({
  previewText,
  children,
}: {
  previewText: string
  children: React.ReactNode
}) {
  return (
    <Html>
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <style>{`
          @media (prefers-color-scheme: dark) {
            .email-avatar { box-shadow: 0 0 0 3px #27272a !important; }
          }
          @media only screen and (max-width: 497px) {
            #email-content, #email-footer {
              width: 92% !important;
              width: calc(100% - 32px) !important;
              max-width: 100% !important;
              table-layout: fixed;
              word-wrap: break-word;
              overflow-wrap: anywhere;
            }
            #email-content img {
              max-width: 100% !important;
              height: auto !important;
            }
          }
        `}</style>
      </Head>
      <Preview>{previewText}</Preview>
      <Tailwind>
        <Body className="mx-auto my-auto bg-zinc-50 pt-[32px] font-sans">
          <Container id="email-content" className="mx-auto my-[40px] w-[465px] max-w-[465px] rounded-2xl border border-solid border-zinc-100 bg-white px-[24px] py-[20px]">
            {children}
          </Container>

          <Container id="email-footer" className="mx-auto mt-[32px] w-[465px]">
            <Hr className="mx-0 my-[20px] h-px w-full bg-zinc-100" />
            <Section className="text-center">
              <EmailAvatar size={80} alt="青柠夜栈" centered />
              <Text className="text-center">
                <Link
                  href="https://reidliao.dev"
                  className="text-zinc-700 underline"
                >
                  <strong>青柠夜栈</strong>
                </Link>
                <br />
                开发者、架构师、软件迷、自建者
              </Text>
              <Text className="text-center">
                <Link
                  href="https://github.com/ReidLiao/reidliao.dev"
                  className="text-xs text-zinc-600 underline"
                >
                  GitHub
                </Link>
              </Text>
            </Section>
          </Container>
        </Body>
      </Tailwind>
    </Html>
  )
}
