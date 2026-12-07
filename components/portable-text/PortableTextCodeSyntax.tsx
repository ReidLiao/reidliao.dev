'use client'

import { createElement, PrismLight as SyntaxHighlighter } from 'react-syntax-highlighter'
import bash from 'react-syntax-highlighter/dist/esm/languages/prism/bash'
import css from 'react-syntax-highlighter/dist/esm/languages/prism/css'
import diff from 'react-syntax-highlighter/dist/esm/languages/prism/diff'
import docker from 'react-syntax-highlighter/dist/esm/languages/prism/docker'
import go from 'react-syntax-highlighter/dist/esm/languages/prism/go'
import ini from 'react-syntax-highlighter/dist/esm/languages/prism/ini'
import javascript from 'react-syntax-highlighter/dist/esm/languages/prism/javascript'
import json from 'react-syntax-highlighter/dist/esm/languages/prism/json'
import jsx from 'react-syntax-highlighter/dist/esm/languages/prism/jsx'
import markdown from 'react-syntax-highlighter/dist/esm/languages/prism/markdown'
import markup from 'react-syntax-highlighter/dist/esm/languages/prism/markup'
import nginx from 'react-syntax-highlighter/dist/esm/languages/prism/nginx'
import python from 'react-syntax-highlighter/dist/esm/languages/prism/python'
import scss from 'react-syntax-highlighter/dist/esm/languages/prism/scss'
import sql from 'react-syntax-highlighter/dist/esm/languages/prism/sql'
import toml from 'react-syntax-highlighter/dist/esm/languages/prism/toml'
import tsx from 'react-syntax-highlighter/dist/esm/languages/prism/tsx'
import typescript from 'react-syntax-highlighter/dist/esm/languages/prism/typescript'
import yaml from 'react-syntax-highlighter/dist/esm/languages/prism/yaml'

const languages: Record<string, unknown> = {
  bash,
  css,
  diff,
  docker,
  go,
  ini,
  javascript,
  json,
  jsx,
  markdown,
  markup,
  nginx,
  python,
  scss,
  sql,
  toml,
  tsx,
  typescript,
  yaml,
}
const aliases: Record<string, string> = {
  sh: 'bash',
  shell: 'bash',
  zsh: 'bash',
  console: 'bash',
  js: 'javascript',
  ts: 'typescript',
  py: 'python',
  yml: 'yaml',
  dockerfile: 'docker',
  html: 'markup',
  xml: 'markup',
  md: 'markdown',
}

for (const [name, language] of Object.entries(languages)) {
  SyntaxHighlighter.registerLanguage(name, language)
}
for (const [alias, target] of Object.entries(aliases)) {
  if (languages[target]) SyntaxHighlighter.registerLanguage(alias, languages[target])
}

const heredocStart = /(?:^|[^<])<<(-?)[ \t]*(?:'(\w+)'|"(\w+)"|\\?(\w+))(?=\s|[;|&]|$)/
const configSection = /^[ \t]*\[[^\]\r\n]+\][ \t]*\r?$/
const configAssignment = /^([ \t]*)([\w.-]+)([ \t]*=[ \t]*)(.*)$/u

function getConfigLines(lines: string[]) {
  const config = new Map<number, string>()
  for (let index = 0; index < lines.length; index++) {
    const opener = lines[index]
    if (opener.trimStart().startsWith('#')) continue

    const match = heredocStart.exec(opener)
    if (!match) continue

    const delimiter = match[2] ?? match[3] ?? match[4]
    const end = lines.findIndex((line, next) =>
      next > index && (match[1] ? line.replace(/^\t+/, '') : line).replace(/\r$/, '') === delimiter
    )
    if (end < 0) continue

    const body = lines.slice(index + 1, end)
    if (body.some((line) => configSection.test(line)) || /\.(?:conf|ini|local)(?=[\s"']|$)/i.test(opener)) {
      body.forEach((line, offset) => config.set(index + 1 + offset, line))
    }
    index = end
  }
  return config
}

function highlightConfigLine(line: string) {
  if (configSection.test(line)) return <span className="code-config-section">{line}</span>
  if (/^[ \t]*[;#]/.test(line)) return <span className="token comment">{line}</span>

  const assignment = configAssignment.exec(line)
  if (!assignment) return line

  const [, indent, key, separator, value] = assignment
  return <>{indent}<span className="code-config-key">{key}</span>{separator}<span className="code-config-value">{value}</span></>
}

export default function PortableTextCodeSyntax({
  language,
  code,
}: {
  language: string
  code: string
}) {
  const isBash = language === 'bash' || aliases[language] === 'bash'
  const configLines = isBash ? getConfigLines(code.split('\n')) : null

  return (
    <SyntaxHighlighter
      language={language}
      wrapLongLines
      useInlineStyles={false}
      customStyle={{
        margin: 0,
        borderRadius: 0,
        background: 'transparent',
        maxWidth: '100%',
      }}
      codeTagProps={{ style: {}, className: `language-${language}` }}
      renderer={({ rows, stylesheet }) =>
        rows.map((row, index) => {
          const config = configLines?.get(index)
          return (
            <span className="article-code-line" key={index}>
              <span aria-hidden="true" className="article-code-number">{index + 1}</span>
              <span className="article-code-text">
                {config === undefined
                  ? createElement({ node: row, stylesheet, useInlineStyles: false, key: index })
                  : <span className="article-code-config">{highlightConfigLine(config)}</span>}
              </span>
            </span>
          )
        })
      }
    >
      {code}
    </SyntaxHighlighter>
  )
}
